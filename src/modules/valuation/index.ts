/**
 * Wallet valuation ("TVL") of accounts the backend does not index yet, e.g. the Safes suggested to a wallet.
 *
 * The value of an account is what its address holds on the account's own network, so the same address on two
 * networks shows two values. A provider answers once per address with the value of every chain, keyed by EVM chain
 * id, so all the networks of an address cost one call; the breakdown is what gets cached.
 *
 * Every cache miss costs one provider call, so a read goes: shared Mongo cache, then the per-caller and global
 * hourly budgets, then the paced provider call. A failure serves the stale value when one is left and is reported
 * per account otherwise; it never fails the request.
 */

import config from '@config'
import { Models } from '@dbModels'
import mapLimitWithDeadline from '@helpers/mapLimitWithDeadline'
import logger from '@logger'
import BottleneckModule from '@modules/bottleneck'
import InFlight from '@modules/inFlight'
import ProviderModule from '@modules/provider'
import type { IWorkspaceAccount, IWorkspaceValuation } from '@src/types/workspace'
import { type HexAddress, type NetworksEnum, TestNetworks } from '@types'
import Bottleneck from 'bottleneck'
import ValuationMetrics, { type ValuationRefusal } from './metrics'
import { type IValuationProvider, ValuationProviderError } from './provider'
import DeBankProvider from './providers/debank'

const llo = logger.logMeta.bind(null, { service: 'valuation' })

/** The one provider for now. A swap is a new `IValuationProvider` here; its name keys the cache apart. */
const provider: IValuationProvider = DeBankProvider

/** Below the limiter's slots, so one request cannot take all of them. */
const ADDRESS_CONCURRENCY = 6
const DEADLINE_RETRY_AFTER_SECONDS = 10
const OVERFLOW_RETRY_AFTER_SECONDS = 10

/** What is cached for an address: its value on every chain that holds some, by EVM chain id. */
interface IAddressBalances {
  usdByChainId: Record<number, number>
  asOf: string
}
/** `refused` says the read was turned away before the provider, even when a stale value was served instead. */
type AddressResult = ({ balances: IAddressBalances } | { error: NonNullable<IWorkspaceValuation['error']> }) & {
  refused?: ValuationRefusal
}

/** A read the module turned away before the provider: a spent budget, or a full limiter. */
class ValuationRefusedError extends ValuationProviderError {
  readonly reason: ValuationRefusal

  constructor(reason: ValuationRefusal, ...args: ConstructorParameters<typeof ValuationProviderError>) {
    super(...args)
    this.reason = reason
  }
}

const ValuationModule = {
  /**
   * Whether the network is a testnet, whose accounts get no value. The network itself is validated at the router
   * against `NetworksEnum`, and the provider has to cover every mainnet of it (see `DeBankProvider`).
   */
  isTestnet(network: NetworksEnum): boolean {
    return TestNetworks.includes(network)
  },

  /**
   * One valuation per account, in the order given. The accounts arrive resolved by `WorkspaceController.getAccounts`
   * (checksummed, de-duplicated, typed), and only DAOs and Safes are valued: an account it resolved to neither
   * answers with its status and error. A testnet account is `unsupported`. Neither makes a provider call; the others
   * are read once per address.
   */
  async resolve(accounts: IWorkspaceAccount[], caller: string): Promise<IWorkspaceValuation[]> {
    const addresses = [
      ...new Set(
        accounts
          .filter(({ network, type }) => type !== 'unknown' && !ValuationModule.isTestnet(network))
          .map(({ address }) => address),
      ),
    ]
    const results = new Map<string, AddressResult>()

    if (addresses.length > 0 && !provider.isConfigured()) {
      for (const address of addresses) results.set(address, { error: { code: 'not-configured' } })
    } else if (addresses.length > 0) {
      // Past the deadline no new address is started and the ones still running are reported `unavailable`. Reads
      // already in flight finish in the background and fill the cache, so a retry finds them.
      const { results: read, expired } = await mapLimitWithDeadline(
        addresses,
        ADDRESS_CONCURRENCY,
        config.VALUATION.TOTAL_TIMEOUT,
        (address: string) => ValuationModule._resolveAddress(provider, address as HexAddress, caller),
      )
      let pending = 0
      addresses.forEach((address, index) => {
        const done = read[index]
        if (done) {
          results.set(address, done.value)
        } else {
          pending += 1
          results.set(address, { error: { code: 'unavailable', retryAfter: DEADLINE_RETRY_AFTER_SECONDS } })
        }
      })
      if (expired) logger.warn('Valuation: total timeout reached', llo({ pending }))
      ValuationModule._warnRefused([...results.values()], caller)
    }

    return accounts.map(({ network, address, type, status, error }) => {
      const account = { network, address }
      if (ValuationModule.isTestnet(network)) return { ...account, status: 'unsupported' }
      if (type === 'unknown') {
        const { code, retryAfter } = error ?? { code: 'unavailable' }
        return { ...account, status, error: { code, ...(retryAfter != null && { retryAfter }) } }
      }

      const result = results.get(account.address)
      if (result && 'balances' in result) {
        // A supported chain that is not listed holds nothing.
        const usd = result.balances.usdByChainId[ProviderModule.getChainId(account.network)] ?? 0
        return { ...account, status: 'available', tvl: { usd: usd.toFixed(2), asOf: result.balances.asOf } }
      }
      return { ...account, status: 'unavailable', error: result?.error ?? { code: 'unavailable' } }
    })
  },

  /**
   * Joins identical reads of one caller in this process; the Mongo cache is shared across callers and workers. The
   * caller is part of the in-flight key because the read is charged to its budget: a caller whose budget is spent
   * must not hand its refusal to another caller that joined the same read.
   */
  _resolveAddress(provider: IValuationProvider, address: HexAddress, caller: string): Promise<AddressResult> {
    const id = `valuation|v2|${provider.name}|${address.toLowerCase()}`
    return InFlight.run(`${id}|${caller}`, () => ValuationModule._read(provider, address, caller, id, Date.now()))
  },

  async _read(
    provider: IValuationProvider,
    address: HexAddress,
    caller: string,
    id: string,
    now: number,
  ): Promise<AddressResult> {
    const cached = await (
      Models.SafeCache.read(id, now) as Promise<{ result: IAddressBalances; fresh: boolean } | null>
    ).catch(error => {
      logger.warn('Valuation: cache read failed', llo({ error }))
      return null
    })
    if (cached?.fresh) return { balances: cached.result }

    try {
      const usdByChainId = await ValuationModule._fetch(provider, address, caller, now)
      const balances: IAddressBalances = { usdByChainId, asOf: new Date(now).toISOString() }
      await Models.SafeCache.write(id, balances, now, config.VALUATION.CACHE_TTL, config.VALUATION.STALE_WINDOW).catch(
        error => logger.warn('Valuation: cache write failed', llo({ error })),
      )
      return { balances }
    } catch (error) {
      const refused = error instanceof ValuationRefusedError ? { refused: error.reason } : {}
      // A slightly old value shows the account is used; an error would hide that.
      if (cached) return { balances: cached.result, ...refused }
      return { error: ValuationModule._toError(error, address), ...refused }
    }
  },

  /** One paced provider call, charged to the caller's and the global hourly budget. */
  async _fetch(
    provider: IValuationProvider,
    address: HexAddress,
    caller: string,
    now: number,
  ): Promise<Record<number, number>> {
    const callerBudget = Models.SafeCache.valuationCallerBudgetId(caller, now)
    const globalBudget = Models.SafeCache.valuationBudgetId(now)

    // A budget store error (Mongo down) is not caught here on purpose: it fails closed. `_read` then serves the stale
    // value or reports `unavailable`. Unlike the Safe reads, which fail open, a valuation is optional and every call
    // costs money, so an outage must not turn into unmetered provider calls.
    //
    // The caller is charged before the global bucket is checked, so a refused request can still cost the caller one
    // unit when the global bucket is full. Accepted for now: the caller bucket is the abuse limit, not a quota.
    let spent: ValuationRefusal | null = null
    if (!(await Models.SafeCache.consumeBudget(callerBudget, config.VALUATION.BUDGET_PER_CALLER_PER_HOUR, now))) {
      spent = 'caller'
    } else if (!(await Models.SafeCache.consumeBudget(globalBudget, config.VALUATION.BUDGET_GLOBAL_PER_HOUR, now))) {
      spent = 'global'
    }
    if (spent) {
      ValuationMetrics.refused.inc({ reason: spent })
      throw new ValuationRefusedError(
        spent,
        'budget-exhausted',
        'Valuation budget for this hour is used up',
        Models.SafeCache.secondsToNextHour(now),
      )
    }

    try {
      return await BottleneckModule.getValuationLimiter().schedule(() => {
        ValuationMetrics.calls.inc()
        return provider.getUsdByChain(address)
      })
    } catch (error) {
      // Rejected by the limiter: nothing reached the provider, so the units are handed back.
      if (error instanceof Bottleneck.BottleneckError) {
        await Promise.all([
          Models.SafeCache.refundBudget(callerBudget),
          Models.SafeCache.refundBudget(globalBudget),
        ]).catch(refundError => logger.warn('Valuation: budget refund failed', llo({ error: refundError })))
        ValuationMetrics.refused.inc({ reason: 'busy' })
        throw new ValuationRefusedError(
          'busy',
          'rate-limited',
          'Too many valuation reads in flight right now',
          OVERFLOW_RETRY_AFTER_SECONDS,
        )
      }
      throw error
    }
  },

  /**
   * One line per request, not per address: a spent budget would otherwise log every address of every request. It
   * names the caller, to tell an hour spent for everyone from one caller asking too much.
   */
  _warnRefused(results: AddressResult[], caller: string): void {
    const refused: Record<ValuationRefusal, number> = { caller: 0, global: 0, busy: 0 }
    for (const result of results) if (result.refused) refused[result.refused] += 1
    if (refused.caller || refused.global || refused.busy) {
      logger.warn(
        'Valuation reads refused before the provider',
        llo({ caller, byCallerLimit: refused.caller, byGlobalLimit: refused.global, busy: refused.busy }),
      )
    }
  },

  _toError(error: unknown, address: string): NonNullable<IWorkspaceValuation['error']> {
    if (ValuationProviderError.isValuationProviderError(error)) {
      if (error.code === 'invalid-response') logger.error('Valuation: invalid provider response', llo({ address }))
      return error.retryAfter == null ? { code: error.code } : { code: error.code, retryAfter: error.retryAfter }
    }
    logger.error('Valuation: read failed', llo({ address, error }))
    return { code: 'unavailable' }
  },
}

export default ValuationModule
