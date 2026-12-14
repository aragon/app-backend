import config from '@config'
import logger from '@logger'
import type { HexAddress } from '@types'
import axios from 'axios'
import { type IValuationProvider, ValuationProviderError } from '../provider'

const llo = logger.logMeta.bind(null, { service: 'valuation-debank' })

/** Ceiling for every `retryAfter` reported, in seconds. */
const MAX_RETRY_AFTER_SECONDS = 3600
const DEFAULT_RATE_LIMIT_RETRY_AFTER_SECONDS = 60
/** DeBank documents no hint for a spent capacity, and units are topped up by a person, so retries are rare. */
const CAPACITY_RETRY_AFTER_SECONDS = 300

function retryAfterOf(error: unknown, fallback: number): number {
  const header = axios.isAxiosError(error) ? error.response?.headers?.['retry-after'] : undefined
  const parsed = Number(header)
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(Math.ceil(parsed), MAX_RETRY_AFTER_SECONDS) : fallback
}

function classify(error: unknown): ValuationProviderError {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined

  // Statuses as documented at https://docs.cloud.debank.com/en/readme/error-code
  // 429: rate limit exceeded. `Retry-After` is not documented, so it is read when present and defaulted otherwise.
  if (status === 429) {
    return new ValuationProviderError(
      'rate-limited',
      'DeBank rate limit reached',
      retryAfterOf(error, DEFAULT_RATE_LIMIT_RETRY_AFTER_SECONDS),
    )
  }

  // 403: capacity limit hit (the units are spent). Needs a person, so it is logged as an error.
  if (status === 403) {
    logger.error('Valuation: DeBank capacity limit reached, top up the units', llo({}))
    return new ValuationProviderError('budget-exhausted', 'DeBank capacity limit reached', CAPACITY_RETRY_AFTER_SECONDS)
  }

  // 401: the key is missing or wrong, which is a configuration fault rather than an outage.
  if (status === 401) {
    logger.error('Valuation: DeBank rejected the access key', llo({}))
    return new ValuationProviderError('not-configured', 'DeBank rejected the access key')
  }

  // 400 (invalid params) cannot come from a normalised address, so it is a bug worth seeing; 500 and the rest are outages.
  if (status === 400) logger.error('Valuation: DeBank rejected the request params', llo({}))

  return new ValuationProviderError(
    'unavailable',
    status == null ? 'DeBank is unreachable' : `DeBank answered ${String(status)}`,
  )
}

/**
 * EVM chain ids of the app networks DeBank is known to cover. Only a chain listed here is reported; any other gets no
 * value instead of a false zero, since a chain DeBank does not index is absent from `chain_list` like an empty one.
 *
 * Checked against the live `/v1/chain/list` (December 2026): every mainnet of the app is in it, by `community_id`,
 * and a real `total_balance` answer returns them under the same ids. A network added to the app later has to be
 * checked against that list before it is added here.
 */
const SUPPORTED_CHAIN_IDS: ReadonlySet<number> = new Set([
  1, // Ethereum
  10, // Optimism
  56, // BNB Chain
  137, // Polygon
  143, // Monad
  324, // zkSync Era
  4114, // Citrea
  4663, // Robinhood
  8453, // Base
  42161, // Arbitrum
  43111, // Hemi
  43114, // Avalanche
  88888, // Chiliz
  747474, // Katana
])

/**
 * DeBank Cloud total balance. One address per request (30 units); `chain_list` holds the value of the address on
 * each chain, keyed by `community_id`, the EVM chain id, DeFi positions included. A real answer lists most chains,
 * zero values among them, so a chain that is missing is read as zero.
 *
 * https://docs.cloud.debank.com/en/readme/api-pro-reference/user
 */
const DeBankProvider: IValuationProvider = {
  name: 'debank',

  isConfigured() {
    return !!config.VALUATION.DEBANK_ACCESS_KEY
  },

  supportsChain(chainId: number) {
    return SUPPORTED_CHAIN_IDS.has(chainId)
  },

  async getUsdByChain(address: HexAddress) {
    if (!DeBankProvider.isConfigured()) {
      throw new ValuationProviderError('not-configured', 'No DeBank access key is configured')
    }

    let body: unknown
    try {
      const response = await axios.get(`${config.VALUATION.DEBANK_BASE_URI}/v1/user/total_balance`, {
        params: { id: address },
        headers: { AccessKey: config.VALUATION.DEBANK_ACCESS_KEY, Accept: 'application/json' },
        timeout: config.VALUATION.TIMEOUT,
      })
      body = response.data
    } catch (error) {
      throw classify(error)
    }

    const chains = (body as { chain_list?: unknown } | null)?.chain_list
    if (!Array.isArray(chains)) {
      throw new ValuationProviderError('invalid-response', 'DeBank total balance did not match the expected contract')
    }

    const usdByChainId: Record<number, number> = {}
    for (const chain of chains as Array<{ community_id?: unknown; usd_value?: unknown } | null>) {
      const chainId = chain?.community_id
      const usd = chain?.usd_value
      if (typeof chainId !== 'number' || typeof usd !== 'number' || !Number.isFinite(usd)) {
        throw new ValuationProviderError('invalid-response', 'DeBank chain entry did not match the expected contract')
      }
      usdByChainId[chainId] = usd
    }

    return usdByChainId
  },
}

export default DeBankProvider
