import config from '@config'
import type { HexAddress } from '@types'
import axios from 'axios'
import { type IValuationProvider, ValuationProviderError } from '../provider'

/** Ceiling for every `retryAfter` reported, in seconds. */
const MAX_RETRY_AFTER_SECONDS = 3600
const DEFAULT_RATE_LIMIT_RETRY_AFTER_SECONDS = 60

function retryAfterOf(error: unknown, fallback: number): number {
  const header = axios.isAxiosError(error) ? error.response?.headers?.['retry-after'] : undefined
  const parsed = Number(header)
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(Math.ceil(parsed), MAX_RETRY_AFTER_SECONDS) : fallback
}

function classify(error: unknown): ValuationProviderError {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined

  if (status === 429) {
    return new ValuationProviderError(
      'rate-limited',
      'DeBank rate limit reached',
      retryAfterOf(error, DEFAULT_RATE_LIMIT_RETRY_AFTER_SECONDS),
    )
  }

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
