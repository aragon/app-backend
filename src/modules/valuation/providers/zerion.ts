import config from '@config'
import type { HexAddress } from '@types'
import axios from 'axios'
import { type IValuationProvider, ValuationProviderError } from '../provider'

/** Ceiling for every `retryAfter` reported, in seconds. */
const MAX_RETRY_AFTER_SECONDS = 3600
const DEFAULT_RATE_LIMIT_RETRY_AFTER_SECONDS = 60
const DEFAULT_PREPARING_RETRY_AFTER_SECONDS = 30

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
      'Zerion rate limit reached',
      retryAfterOf(error, DEFAULT_RATE_LIMIT_RETRY_AFTER_SECONDS),
    )
  }

  // Zerion answers 503 while the data of a wallet is being prepared, with a `Retry-After`.
  if (status === 503) {
    return new ValuationProviderError(
      'unavailable',
      'Zerion is preparing the wallet data',
      retryAfterOf(error, DEFAULT_PREPARING_RETRY_AFTER_SECONDS),
    )
  }

  return new ValuationProviderError(
    'unavailable',
    status == null ? 'Zerion is unreachable' : `Zerion answered ${String(status)}`,
  )
}

/**
 * Zerion wallet portfolio. One address per request; `total.positions` is the value of the whole wallet across every
 * chain Zerion covers. `filter[positions]=no_filter` adds the DeFi positions to the tokens held in the wallet.
 *
 * https://developers.zerion.io/api-reference/wallets/get-wallet-portfolio
 */
const ZerionProvider: IValuationProvider = {
  name: 'zerion',

  isConfigured() {
    return !!config.VALUATION.ZERION_API_KEY
  },

  async getTotalUsd(address: HexAddress) {
    if (!ZerionProvider.isConfigured()) {
      throw new ValuationProviderError('not-configured', 'No Zerion API key is configured')
    }

    let body: unknown
    try {
      const response = await axios.get(`${config.VALUATION.ZERION_BASE_URI}/wallets/${address}/portfolio`, {
        params: { currency: 'usd', 'filter[positions]': 'no_filter' },
        // HTTP Basic with the API key as the username and an empty password.
        headers: {
          Authorization: `Basic ${Buffer.from(`${config.VALUATION.ZERION_API_KEY}:`).toString('base64')}`,
          Accept: 'application/json',
        },
        timeout: config.VALUATION.TIMEOUT,
      })
      body = response.data
    } catch (error) {
      throw classify(error)
    }

    const total = (body as { data?: { attributes?: { total?: { positions?: unknown } } } } | null)?.data?.attributes
      ?.total?.positions
    if (typeof total !== 'number' || !Number.isFinite(total)) {
      throw new ValuationProviderError('invalid-response', 'Zerion portfolio did not match the expected contract')
    }

    return total
  },
}

export default ZerionProvider
