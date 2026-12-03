/**
 * Registering a Safe for tracking: the admin path, and the workspace path a public endpoint exposes.
 *
 * A registered Safe gets what a DAO gets - owners, its Safe transactions, transfers and assets - so a
 * registration costs a full-depth Safe history backfill and a transfer crawl from its creation block.
 * The admin path is trusted and always re-queues the first sync. The workspace path is not: it is
 * idempotent, registers each Safe once however many workspaces ask, honours an admin removal, and
 * is capped per hour across every caller so it cannot drain the shared Safe API budget.
 */

import config from '@config'
import { Models } from '@dbModels'
import RabbitMQHelper from '@helpers/rabbitMQ'
import logger from '@logger'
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
   */
  async ensure(accounts: SafeRef[]): Promise<ISafeRegistrationResult[]> {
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
      Models.SafeAccount.find({ id: { $in: ids } }, { id: 1, tracked: 1, blocked: 1 })
        .lean()
        .then(found => new Map(found.map(row => [row.id, row]))),
    ])

    const tracked: string[] = []
    const results = await mapLimit<SafeRef, ISafeRegistrationResult>(
      accounts,
      CHECK_CONCURRENCY,
      async (account: SafeRef) => {
        const id = Models.SafeAccount.buildId(account.network, account.address)
        const row = rows.get(id)
        if (daos.has(id)) return { ...account, status: ISafeRegistrationStatus.dao }
        if (row?.tracked) {
          tracked.push(id)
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
          return await SafeRegistrationModule._claim(account, now)
        } catch (error) {
          logger.warn('Unable to register a Safe for a workspace', llo({ ...account, error }))
          return { ...account, status: ISafeRegistrationStatus.unavailable }
        }
      },
    )

    try {
      await Models.SafeAccount.touch(tracked, new Date(now))
    } catch (error) {
      logger.warn('Unable to mark workspace Safes as seen', llo({ count: tracked.length, error }))
    }

    return results
  },

  /** Check, take a slot of the hourly cap, claim, queue - each step undone if a later one fails. */
  async _claim(account: SafeRef, now: number): Promise<ISafeRegistrationResult> {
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

    const budgetId = Models.SafeCache.registrationBudgetId(now)
    if (!(await Models.SafeCache.consumeBudget(budgetId, config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR, now))) {
      logger.warn('Workspace Safe registration cap reached for this hour', llo({ network, address }))
      return {
        ...account,
        status: ISafeRegistrationStatus.deferred,
        retryAfter: Math.ceil((HOUR_MS - (now % HOUR_MS)) / 1000),
      }
    }

    if (!(await Models.SafeAccount.claim(network, address, new Date(now)))) {
      // Another request registered it first, or an admin removed it meanwhile. No sync of ours runs.
      await Models.SafeCache.refundBudget(budgetId)
      const row = await Models.SafeAccount.findOne({ id: Models.SafeAccount.buildId(network, address) }).lean()
      return {
        ...account,
        status: row?.tracked ? ISafeRegistrationStatus.tracked : ISafeRegistrationStatus.unsupported,
      }
    }

    try {
      await SafeRegistrationModule._queueStart(account)
    } catch (error) {
      // A tracked Safe whose first sync never runs would answer `tracked` forever, so hand it back.
      logger.warn('Unable to queue the first sync of a workspace Safe', llo({ network, address, error }))
      await Models.SafeAccount.release(network, address)
      await Models.SafeCache.refundBudget(budgetId)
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

  async _queueStart({ network, address }: SafeRef): Promise<void> {
    await RabbitMQHelper.sendMessage(
      EnumQueueName.safeTrack,
      { id: `safe-track-${network}-${address}`, params: { network, address } },
      { throwOnError: true },
    )
  },
}

export default SafeRegistrationModule
