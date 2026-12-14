import type { HexAddress } from '@types'

export type IValuationErrorCode =
  | 'not-configured'
  | 'rate-limited'
  | 'budget-exhausted'
  | 'unavailable'
  | 'invalid-response'

/** A failed provider read, in the vocabulary the endpoint reports per account. `retryAfter` is in seconds. */
export class ValuationProviderError extends Error {
  readonly code: IValuationErrorCode
  readonly retryAfter?: number

  constructor(code: IValuationErrorCode, message: string, retryAfter?: number) {
    super(message)
    this.code = code
    this.retryAfter = retryAfter
  }

  static isValuationProviderError(error: unknown): error is ValuationProviderError {
    return error instanceof ValuationProviderError
  }
}

/**
 * A source of wallet valuations. Providers are deliberately thin: pacing, caching and budgets live in
 * `ValuationModule`, so adding one means a single file that turns an address into a USD value per chain.
 */
export interface IValuationProvider {
  /** Part of every cache key, so values of another provider are never served after a switch. */
  readonly name: string
  /** Whether the provider can be called, i.e. its key is set. */
  isConfigured(): boolean
  /**
   * Value in USD of the wallet per EVM chain id, DeFi positions included. A provider has to cover every mainnet of
   * the app, otherwise it is not used: a chain that is missing from the answer holds nothing.
   * Throws a `ValuationProviderError` when the value cannot be read.
   */
  getUsdByChain(address: HexAddress): Promise<Record<number, number>>
}
