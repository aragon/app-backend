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
 * DeBank Cloud total balance. One address per request; `total_usd_value` is the value of every asset of the address
 * across all the chains DeBank covers, DeFi positions included.
 *
 * https://docs.cloud.debank.com/en/readme/api-pro-reference/user
 */
const DeBankProvider: IValuationProvider = {
  name: 'debank',

  isConfigured() {
    return !!config.VALUATION.DEBANK_ACCESS_KEY
  },

  async getTotalUsd(address: HexAddress) {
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

    const total = (body as { total_usd_value?: unknown } | null)?.total_usd_value
    if (typeof total !== 'number' || !Number.isFinite(total)) {
      throw new ValuationProviderError('invalid-response', 'DeBank total balance did not match the expected contract')
    }

    return total
  },
}

export default DeBankProvider
