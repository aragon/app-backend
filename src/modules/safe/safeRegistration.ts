/**
 * Registering a Safe for tracking: the admin path, and the workspace path a public endpoint exposes.
 *
 * A registered Safe gets what a DAO gets - owners, its Safe transactions, transfers and assets - so a
 * registration costs a full-depth Safe history backfill and a transfer crawl from its creation block.
 * The admin path is trusted and always re-queues the first sync. The workspace path is not: it is
 * idempotent, registers each Safe once however many workspaces ask, honours an admin removal, and
 * is capped per hour across every caller so it cannot drain the shared Safe API budget. Each caller
 * also has an hourly limit of its own inside that cap, so a single caller cannot spend the hour for
 * everyone else.
 *
 * The workspace path also repairs. A first sync can fail after it was queued - the job is dropped
 * after its retries, a crawler stops on an error, the creation block cannot be found, a backfill
 * stops past its first page - and nothing else retries it. So an open that finds a tracked Safe with
 * no transfer sync stamp or no completed backfill queues the first sync again in repair mode, at most
 * once a day per Safe.
 */

import config from '@config'
import { Models } from '@dbModels'
import RabbitMQHelper from '@helpers/rabbitMQ'
import logger from '@logger'
import SafeRegistrationMetrics, { type SpentLimit } from '@modules/safe/registrationMetrics'
import SafeReadRequestModule from '@modules/safe/safeReadRequest'
import {
  EnumQueueName,
  getSafeShortName,
  type HexAddress,
  ISafeErrorCode,
  ISafeReadKind,
  type ISafeRegistrationResult,
  ISafeRegistrationStatus,
  type NetworksEnum,
} from '@types'
import { mapLimit } from 'async'

const llo = logger.logMeta.bind(null, { service: 'module:SafeRegistration' })

const HOUR_MS = 60 * 60 * 1000
/** Safe checks in flight per request. Each is a gateway round trip with chain reads behind it. */
const CHECK_CONCURRENCY = 4

type SafeRef = { network: NetworksEnum; address: HexAddress }
/** What one `ensure` call learns as it goes, shared by its workers. */
type RequestState = {
  /** Accounts answered `deferred`, by the limit that was reached. */
  deferred: Record<SpentLimit, number>
  /** A limit a worker found spent when charging. Accounts not started yet defer without a Safe check. */
  spent: SpentLimit | null
}
/** A tracked Safe whose first sync did not finish; `backfill` when no history backfill completed. */
type RepairCandidate = { account: SafeRef; backfill: boolean; lastSeenAt: Date | null }

const SafeRegistrationModule = {
  /**
   * The admin registration. Throws for a non-Safe or a chain with no Safe service before anything is
   * written, and re-queues the first sync even for a tracked Safe, which is how an admin repairs one
   * whose first sync never ran.
   */
  async register({ network, address }: SafeRef): Promise<void> {
    await SafeRegistrationModule._checkSafe({ network, address }, Date.now())
    await Models.SafeAccount.track(network, address)
    await SafeRegistrationModule._queueStart({ network, address })
  },

  /**
   * The workspace registration, for checksummed and de-duplicated accounts. Answers one result per
   * account in the order given and never throws for one account's failure: a caller asks again on
   * its next open, so each failure is an answer it can act on.
   *
   * `caller` is who asked, as `ClientIpHelper.callerKey` gives it. Each new registration takes a slot
   * of that caller's hourly limit and one of the global cap.
   */
  async ensure(accounts: SafeRef[], caller: string): Promise<ISafeRegistrationResult[]> {
    if (!accounts.length) return []
    const now = Date.now()
    const ids = accounts.map(({ network, address }) => Models.SafeAccount.buildId(network, address))

    const [daos, rows] = await Promise.all([
      Models.Dao.find(
        { $or: accounts.map(({ network, address }) => ({ network, address })) },
        { network: 1, address: 1 },
      )
        .lean()
        .then(found => new Set(found.map(dao => Models.SafeAccount.buildId(dao.network, dao.address)))),
      Models.SafeAccount.find(
        { id: { $in: ids } },
        {
          id: 1,
          tracked: 1,
          blocked: 1,
          transfersSyncedAt: 1,
          assetsSyncedAt: 1,
          historyBackfilledAt: 1,
          lastSeenAt: 1,
        },
      )
        .lean()
        .then(found => new Map(found.map(row => [row.id, row]))),
    ])

    const tracked: string[] = []
    const unsynced: RepairCandidate[] = []
    const state: RequestState = { deferred: { cap: 0, caller: 0 }, spent: null }
    // Read once, and only if some account gets that far: with the hour spent, for everyone or for this
    // caller, answer `deferred` before a Safe check, so a full cap costs no gateway read per account.
    // A limit that fills during the request is recorded by the worker that hits it, in `state.spent`.
    let spent: Promise<SpentLimit | null> | null = null
    const spentLimit = () => (spent ??= SafeRegistrationModule._spentLimit(now, caller))
    const results = await mapLimit<SafeRef, ISafeRegistrationResult>(
      accounts,
      CHECK_CONCURRENCY,
      async (account: SafeRef) => {
        const id = Models.SafeAccount.buildId(account.network, account.address)
        const row = rows.get(id)
        if (daos.has(id)) return { ...account, status: ISafeRegistrationStatus.dao }
        if (row?.tracked) {
          if (Models.SafeAccount.isFullySynced(row)) tracked.push(id)
          else unsynced.push({ account, backfill: !row.historyBackfilledAt, lastSeenAt: row.lastSeenAt })
          return { ...account, status: ISafeRegistrationStatus.tracked }
        }
        if (row?.blocked) return { ...account, status: ISafeRegistrationStatus.unsupported }
        if (!getSafeShortName(account.network)) {
          return {
            ...account,
            status: ISafeRegistrationStatus.unsupported,
            error: { code: ISafeErrorCode.unsupportedChain },
          }
        }

        try {
          const limit = (await spentLimit()) ?? state.spent
          if (limit) return SafeRegistrationModule._deferred(account, now, limit, state)
          return await SafeRegistrationModule._claim(account, now, caller, state)
        } catch (error) {
          logger.warn('Unable to register a Safe for a workspace', llo({ ...account, error }))
          return { ...account, status: ISafeRegistrationStatus.unavailable }
        }
      },
    )

    const { deferred } = state
    if (deferred.cap || deferred.caller) {
      // One line per request, not per account: a spent cap would otherwise log every untracked Safe of
      // every workspace open. It names the caller, to tell an hour spent for everyone from one caller
      // asking too much.
      logger.warn(
        'Workspace Safe registrations deferred for this hour',
        llo({ caller, byCap: deferred.cap, byCallerLimit: deferred.caller }),
      )
    }

    await SafeRegistrationModule._repair(unsynced, now)
    try {
      await Models.SafeAccount.touch(tracked, new Date(now))
    } catch (error) {
      logger.warn('Unable to mark workspace Safes as seen', llo({ count: tracked.length, error }))
    }

    return results
  },

  /**
   * Queue the first sync again for tracked Safes whose transfers never reached the head, whose balances
   * were never all stored, or whose backfill never completed. The claim marks each as seen, so it runs at most once a day per Safe and
   * once across concurrent opens. A repair that will backfill spends Safe API budget, so it takes a
   * slot of the hourly cap first; with none left it waits for a later open, its day not spent. It
   * takes none of the caller's limit: it only re-queues a Safe registered before, which no caller can
   * multiply.
   */
  async _repair(candidates: RepairCandidate[], now: number): Promise<void> {
    for (const { account, backfill, lastSeenAt } of candidates) {
      if (lastSeenAt && now - lastSeenAt.getTime() < Models.SafeAccount.SEEN_INTERVAL_MS) continue
      const id = Models.SafeAccount.buildId(account.network, account.address)
      const claimedAt = new Date(now)
      let slot: string | null = null
      let claimed = false
      try {
        if (backfill) {
          slot = await SafeRegistrationModule._takeSlot(now)
          if (!slot) continue
        }
        claimed = await Models.SafeAccount.claimRepair(id, claimedAt)
        if (!claimed) {
          await SafeRegistrationModule._refund(slot)
          continue
        }
        await SafeRegistrationModule._queueStart(account, true)
        logger.info('Repair of an unsynced Safe queued by a workspace', llo({ ...account, backfill }))
      } catch (error) {
        logger.warn('Unable to queue the repair of an unsynced Safe', llo({ ...account, error }))
        await SafeRegistrationModule._refund(slot).catch(() => undefined)
        // A claim kept without its job would hold the next repair back for a day.
        if (claimed) {
          await Models.SafeAccount.releaseRepair(id, claimedAt, lastSeenAt).catch(releaseError =>
            logger.warn('Unable to release the repair claim of an unsynced Safe', llo({ ...account, releaseError })),
          )
        }
      }
    }
  },

  /** One slot of the hourly cap, for a sync that will spend Safe API budget. Null once the cap is reached. */
  async _takeSlot(now: number): Promise<string | null> {
    const budgetId = Models.SafeCache.registrationBudgetId(now)
    const granted = await Models.SafeCache.consumeBudget(budgetId, config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR, now)
    return granted ? budgetId : null
  },

  /**
   * A slot of the caller's hourly limit, then one of the global cap, for a new registration. Once either
   * is reached, the limit that was, with nothing kept. The caller's comes first, so a caller past its
   * limit never writes to the shared bucket.
   */
  async _takeRegistrationSlots(now: number, caller: string): Promise<{ slots: string[] } | { spent: SpentLimit }> {
    const callerId = Models.SafeCache.registrationCallerBudgetId(caller, now)
    const limit = config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR
    if (!(await Models.SafeCache.consumeBudget(callerId, limit, now))) return { spent: 'caller' }

    let slot: string | null
    try {
      slot = await SafeRegistrationModule._takeSlot(now)
    } catch (error) {
      await SafeRegistrationModule._refund(callerId).catch(() => undefined)
      throw error
    }
    if (!slot) {
      await SafeRegistrationModule._refund(callerId)
      return { spent: 'cap' }
    }
    return { slots: [callerId, slot] }
  },

  /**
   * Which limit leaves this caller no slot this hour, the global cap first, or null while both have
   * room. A hint: `_takeRegistrationSlots` still decides.
   */
  async _spentLimit(now: number, caller: string): Promise<SpentLimit | null> {
    const [cap, own] = await Promise.all([
      Models.SafeCache.isBudgetSpent(
        Models.SafeCache.registrationBudgetId(now),
        config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR,
      ),
      Models.SafeCache.isBudgetSpent(
        Models.SafeCache.registrationCallerBudgetId(caller, now),
        config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR,
      ),
    ])
    if (cap) return 'cap'
    return own ? 'caller' : null
  },

  /** Past the cap or the caller's limit: ask again once the hour rolls over. Counted, logged by `ensure`. */
  _deferred(account: SafeRef, now: number, limit: SpentLimit, state: RequestState): ISafeRegistrationResult {
    state.deferred[limit] += 1
    SafeRegistrationMetrics.deferred.inc({ limit })
    return {
      ...account,
      status: ISafeRegistrationStatus.deferred,
      retryAfter: Math.ceil((HOUR_MS - (now % HOUR_MS)) / 1000),
    }
  },

  /**
   * Give slots back, each on its own: one failed refund must not keep the other, the global cap's
   * included, from going back. Once all have settled, throws the first failure and logs the others.
   */
  async _refund(...slots: (string | null)[]): Promise<void> {
    const ids = slots.filter((slot): slot is string => !!slot)
    const settled = await Promise.allSettled(ids.map(id => Models.SafeCache.refundBudget(id)))
    const failed = settled.flatMap((result, index) =>
      result.status === 'rejected' ? [{ slot: ids[index], error: result.reason }] : [],
    )
    for (const { slot, error } of failed.slice(1)) {
      logger.warn('Unable to refund a registration slot', llo({ slot, error }))
    }
    if (failed.length) throw failed[0].error
  },

  /**
   * Check, take a slot of the caller's limit and of the hourly cap, claim, queue - each step undone if a
   * later one fails.
   *
   * Every Safe takes the same path, a DAO's Safe included: being a DAO's Safe is decided from rows
   * anyone can create by installing a DAO, so it vouches for nothing. The first sync is queued in
   * repair mode, which backfills only when no backfill completed - so a Safe whose history its DAO
   * association already backfilled crawls its transfers without spending Safe API budget again.
   */
  async _claim(account: SafeRef, now: number, caller: string, state: RequestState): Promise<ISafeRegistrationResult> {
    const { network, address } = account
    try {
      await SafeRegistrationModule._checkSafe(account, now)
    } catch (error) {
      const safeError = SafeReadRequestModule.getError(error)
      if (!safeError) throw error
      const unsupported = [ISafeErrorCode.notFound, ISafeErrorCode.unsupportedChain].includes(safeError.code)
      return {
        ...account,
        status: unsupported ? ISafeRegistrationStatus.unsupported : ISafeRegistrationStatus.unavailable,
        error: { code: safeError.code },
        ...(safeError.retryAfter != null && { retryAfter: safeError.retryAfter }),
      }
    }

    // The cap or the caller's limit can fill between the read in `ensure` and here; the charge decides.
    const taken = await SafeRegistrationModule._takeRegistrationSlots(now, caller)
    if ('spent' in taken) {
      state.spent ??= taken.spent
      return SafeRegistrationModule._deferred(account, now, taken.spent, state)
    }
    const refund = () => SafeRegistrationModule._refund(...taken.slots)

    let claimed: boolean
    try {
      claimed = await Models.SafeAccount.claim(network, address, new Date(now))
    } catch (error) {
      // Nothing of ours was queued, so the slots go back; the open answers `unavailable` and the next retries.
      await refund().catch(refundError =>
        logger.warn('Unable to refund the slots of a failed claim', llo({ network, address, refundError })),
      )
      throw error
    }
    if (!claimed) {
      // Another request registered it first, or an admin removed it meanwhile. No sync of ours runs.
      await refund()
      const row = await Models.SafeAccount.findOne({ id: Models.SafeAccount.buildId(network, address) }).lean()
      return {
        ...account,
        status: row?.tracked ? ISafeRegistrationStatus.tracked : ISafeRegistrationStatus.unsupported,
      }
    }

    try {
      await SafeRegistrationModule._queueStart(account, true)
    } catch (error) {
      // A tracked Safe whose first sync never runs would answer `tracked` forever, so hand it back.
      logger.warn('Unable to queue the first sync of a workspace Safe', llo({ network, address, error }))
      // Both undone even if one fails: a kept slot would hold capacity back for the rest of the hour.
      const undone = await Promise.allSettled([Models.SafeAccount.release(network, address), refund()])
      const failed = undone.find(result => result.status === 'rejected')
      if (failed) throw failed.reason
      return {
        ...account,
        status: ISafeRegistrationStatus.unavailable,
        error: { code: ISafeErrorCode.connectionError },
      }
    }

    logger.info('Safe registered by a workspace', llo({ network, address }))
    return { ...account, status: ISafeRegistrationStatus.registered }
  },

  /** Owners and threshold from chain through the gateway. Costs no Safe API budget. */
  async _checkSafe({ network, address }: SafeRef, now: number): Promise<void> {
    await SafeReadRequestModule.send({ sentAt: now, network, address, kind: ISafeReadKind.info })
  },

  async _queueStart({ network, address }: SafeRef, repair = false): Promise<void> {
    await RabbitMQHelper.sendMessage(
      EnumQueueName.safeTrack,
      repair
        ? { id: `safe-track-${network}-${address}-repair`, params: { network, address, repair: true } }
        : { id: `safe-track-${network}-${address}`, params: { network, address } },
      { throwOnError: true },
    )
  },
}

export default SafeRegistrationModule
