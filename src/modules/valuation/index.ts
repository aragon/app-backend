/**
 * Wallet valuation ("TVL") of accounts the backend does not index yet, e.g. the Safes suggested to a wallet.
 *
 * The value is the total of the whole wallet address across every chain the provider covers, not of one network:
 * it answers "is this account really used", which is what the suggestions list needs, and it needs no map between
 * our networks and the chain ids of a provider. The same address on two networks therefore shows the same value.
 *
 * Every cache miss costs one provider call, so a read goes: shared Mongo cache, then the per-caller and global
 * hourly budgets, then the paced provider call. A failure serves the stale value when one is left and is reported
 * per account otherwise; it never fails the request.
 */

import config from '@config'
import { Models } from '@dbModels'
import logger from '@logger'
import BottleneckModule from '@modules/bottleneck'
import InFlight from '@modules/inFlight'
import WorkspaceAccountScope from '@modules/workspace/accountScope'
import type { IWorkspaceAccountRef, IWorkspaceValuation } from '@src/types/workspace'
import { type HexAddress, NetworksEnum } from '@types'
import { mapLimit } from 'async'
import Bottleneck from 'bottleneck'
import { type IValuationProvider, ValuationProviderError } from './provider'
import ZerionProvider from './providers/zerion'

const llo = logger.logMeta.bind(null, { service: 'valuation' })

/** Providers by the name `VALUATION.PROVIDER` takes. A new provider is one file and one line here. */
const providers: Record<string, IValuationProvider> = {
  [ZerionProvider.name]: ZerionProvider,
}

/** Networks with no real value to show. They are not sent to the provider. */
const testnets: ReadonlySet<NetworksEnum> = new Set([
  NetworksEnum.ethereumSepolia,
  NetworksEnum.ethereumHoodi,
  NetworksEnum.polygonAmoy,
  NetworksEnum.baseSepolia,
  NetworksEnum.bnbTestnet,
])

const ADDRESS_CONCURRENCY = 4
const BUDGET_EXHAUSTED_RETRY_AFTER_SECONDS = 300
const OVERFLOW_RETRY_AFTER_SECONDS = 10

type ValuationTvl = NonNullable<IWorkspaceValuation['tvl']>
type AddressResult = { tvl: ValuationTvl } | { error: NonNullable<IWorkspaceValuation['error']> }

const ValuationModule = {
  /** Whether the network is a testnet, whose accounts get no value. */
  isTestnet(network: NetworksEnum): boolean {
    return testnets.has(network)
  },

  /**
   * One valuation per account, in the order of the normalised (checksummed, de-duplicated) accounts. Testnet
   * accounts are `unsupported` without a provider call; the others are read once per address.
   */
  async resolve(accounts: IWorkspaceAccountRef[], caller: string): Promise<IWorkspaceValuation[]> {
    const scoped = WorkspaceAccountScope.normalize(accounts)
    const addresses = [
      ...new Set(scoped.filter(({ network }) => !ValuationModule.isTestnet(network)).map(({ address }) => address)),
    ]
    const results = new Map<string, AddressResult>()

    const provider = providers[config.VALUATION.PROVIDER]
    if (addresses.length > 0 && !provider?.isConfigured()) {
      if (!provider)
        logger.error('Valuation: unknown provider configured', llo({ provider: config.VALUATION.PROVIDER }))
      for (const address of addresses) results.set(address, { error: { code: 'not-configured' } })
    } else if (addresses.length > 0) {
      await mapLimit(addresses, ADDRESS_CONCURRENCY, async (address: string) => {
        results.set(address, await ValuationModule._resolveAddress(provider, address as HexAddress, caller))
      })
    }

    return scoped.map(account => {
      if (ValuationModule.isTestnet(account.network)) return { ...account, status: 'unsupported' }

      const result = results.get(account.address)
      if (result && 'tvl' in result) return { ...account, status: 'available', tvl: result.tvl }
      return { ...account, status: 'unavailable', error: result?.error ?? { code: 'unavailable' } }
    })
  },

  /** Joins identical reads in this process; the Mongo cache does the same across workers. */
  _resolveAddress(provider: IValuationProvider, address: HexAddress, caller: string): Promise<AddressResult> {
    const id = `valuation|v1|${provider.name}|${address.toLowerCase()}`
    return InFlight.run(id, () => ValuationModule._read(provider, address, caller, id, Date.now()))
  },

  async _read(
    provider: IValuationProvider,
    address: HexAddress,
    caller: string,
    id: string,
    now: number,
  ): Promise<AddressResult> {
    const cached = await (
      Models.SafeCache.read(id, now) as Promise<{ result: ValuationTvl; fresh: boolean } | null>
    ).catch(error => {
      logger.warn('Valuation: cache read failed', llo({ error }))
      return null
    })
    if (cached?.fresh) return { tvl: cached.result }

    try {
      const usd = await ValuationModule._fetch(provider, address, caller, now)
      const tvl: ValuationTvl = { usd: usd.toFixed(2), asOf: new Date(now).toISOString() }
      await Models.SafeCache.write(id, tvl, now, config.VALUATION.CACHE_TTL, config.VALUATION.STALE_WINDOW).catch(
        error => logger.warn('Valuation: cache write failed', llo({ error })),
      )
      return { tvl }
    } catch (error) {
      // A slightly old value shows the account is used; an error would hide that.
      if (cached) return { tvl: cached.result }
      return { error: ValuationModule._toError(error, address) }
    }
  },

  /** One paced provider call, charged to the caller's and the global hourly budget. */
  async _fetch(provider: IValuationProvider, address: HexAddress, caller: string, now: number): Promise<number> {
    const bucket = Models.SafeCache.hourBucket(now)
    const callerBudget = `valuation|budget|caller|${caller}|${bucket}`
    const globalBudget = `valuation|budget|global|${bucket}`

    // A budget store error (Mongo down) is not caught here on purpose: it fails closed. `_read` then serves the stale
    // value or reports `unavailable`. Unlike the Safe reads, which fail open, a valuation is optional and every call
    // costs money, so an outage must not turn into unmetered provider calls.
    //
    // The caller is charged before the global bucket is checked, so a refused request can still cost the caller one
    // unit when the global bucket is full. Accepted for now: the caller bucket is the abuse limit, not a quota.
    const allowed =
      (await Models.SafeCache.consumeBudget(callerBudget, config.VALUATION.BUDGET_PER_CALLER_PER_HOUR, now)) &&
      (await Models.SafeCache.consumeBudget(globalBudget, config.VALUATION.BUDGET_GLOBAL_PER_HOUR, now))
    if (!allowed) {
      throw new ValuationProviderError(
        'budget-exhausted',
        'Valuation budget for this hour is used up',
        BUDGET_EXHAUSTED_RETRY_AFTER_SECONDS,
      )
    }

    try {
      return await BottleneckModule.getValuationLimiter().schedule(() => provider.getTotalUsd(address))
    } catch (error) {
      // Rejected by the limiter: nothing reached the provider, so the units are handed back.
      if (error instanceof Bottleneck.BottleneckError) {
        await Promise.all([
          Models.SafeCache.refundBudget(callerBudget),
          Models.SafeCache.refundBudget(globalBudget),
        ]).catch(refundError => logger.warn('Valuation: budget refund failed', llo({ error: refundError })))
        throw new ValuationProviderError(
          'rate-limited',
          'Too many valuation reads in flight right now',
          OVERFLOW_RETRY_AFTER_SECONDS,
        )
      }
      throw error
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
