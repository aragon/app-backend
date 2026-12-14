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
 * `ValuationModule`, so adding one means a single file that turns an address into a USD value.
 */
export interface IValuationProvider {
  /** Part of every cache key, so values of another provider are never served after a switch. */
  readonly name: string
  /** Whether the provider can be called, i.e. its key is set. */
  isConfigured(): boolean
  /**
   * Total value in USD of the wallet across every chain the provider covers, DeFi positions included.
   * Throws a `ValuationProviderError` when the value cannot be read.
   */
  getTotalUsd(address: HexAddress): Promise<number>
}
