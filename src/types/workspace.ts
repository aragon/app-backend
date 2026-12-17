import type { HexAddress, NetworksEnum } from './networks'
import type { IPaginationParams } from './pagination'
import type { IDaoResponse, IProposalsResponse } from './routers'
import type { ISafeInfo, ISafeInfoResponse, ISafeMultisigTransaction } from './safe'

export interface IWorkspaceAccountRef {
  network: NetworksEnum
  address: HexAddress
}

export type IWorkspaceRankedSuggestion = IWorkspaceAccountRef & { id: string; role: 'creator' | 'member' }

export type IWorkspaceAccountSuggestion =
  | { account: IWorkspaceAccountRef & { type: 'dao' }; role: 'creator' | 'member'; dao: IDaoResponse }
  | { account: IWorkspaceAccountRef & { type: 'safe' }; role: 'member'; dao?: never }

export type IWorkspaceResource = 'assets' | 'transactions' | 'proposals' | 'members' | 'governances' | 'todo'

export interface IWorkspaceQuery<T = Record<string, never>> {
  accounts: IWorkspaceAccountRef[]
  filters: T
  pagination: IPaginationParams
}

export interface IWorkspaceCoverage {
  account: IWorkspaceAccountRef
  resource: IWorkspaceResource
  source: 'index' | 'safe'
  /** `partial` means the source holds more than the single page that was read. */
  status: 'available' | 'unverified' | 'partial' | 'unsupported' | 'unavailable'
  /**
   * The data may be behind; it is still usable and must be displayed. Set when a Safe's pending queue
   * was served from the stale cache window (a refresh is queued), or - transactions only - for a DAO's
   * Safe whose own transfers and history are not synced yet: registered, or never registered (deferred
   * past the cap, or removed by an admin), in which case it stays set. Never a reason to re-poll.
   */
  stale?: boolean
  error?: { code: string; retryAfter?: number }
}

export interface IWorkspaceAccount extends IWorkspaceAccountRef {
  type: 'dao' | 'safe' | 'unknown'
  status: 'available' | 'unsupported' | 'unavailable'
  /**
   * A DAO, or a registered Safe whose transactions are complete: transfers crawled to the chain head and history
   * backfilled. Does not wait for its balances - `assetsIndexed` says when those are complete.
   */
  indexed: boolean
  /** Safes only: registered for tracking, by an admin or by `POST /v2/workspaces/track`. */
  tracked?: boolean
  /**
   * Safes only: a registered Safe whose balances are all stored after its transfer crawl, which makes its assets
   * complete - the same rule as its `assets` coverage. Can be set before `indexed` while the history backfill runs
   * or stalls.
   */
  assetsIndexed?: boolean
  name?: string | null
  safe?: ISafeInfoResponse
  error?: { code: string; retryAfter?: number }
}

/**
 * A body plugin of a selected DAO. Processes such as the SPP have no members and are not listed,
 * nor are the Safes in their stages. A Safe selected as an account has no bodies.
 */
export interface IWorkspaceGovernance {
  address: HexAddress
  type: string
  /** The DAO's slug for the body, null for a plugin without one. */
  slug?: string | null
  name?: string | null
  description?: string | null
  processKey?: string | null
}

/** The bodies of one selected account. The members query attributes memberships to exactly this set. */
export interface IWorkspaceAccountGovernances {
  account: IWorkspaceAccountRef & { type: IWorkspaceAccount['type'] }
  governances: IWorkspaceGovernance[]
}

export interface IWorkspaceMembership {
  account: IWorkspaceAccountRef
  governance: { address: HexAddress; type: string }
  role: 'member' | 'owner'
  votingPower?: string
  tokenBalance?: string
}

export interface IWorkspaceMember {
  network: NetworksEnum
  address: HexAddress
  memberships: IWorkspaceMembership[]
}

export interface IWorkspaceTodoQuery {
  accounts: IWorkspaceAccountRef[]
  /** The wallet whose to-do list is read. Eligibility is a property of this address. */
  memberAddress: HexAddress
  filters: { network?: NetworksEnum }
}

/** An active proposal the member can vote on and has not voted on yet. */
export type IWorkspaceTodoProposal = IProposalsResponse & {
  /** When the member's vote window closes; the current stage's end for a process proposal. */
  voteEndDate: number
}

/** A live Safe transaction the member owns a signature on and has not confirmed yet. */
export interface IWorkspaceTodoTransaction {
  id: string
  account: IWorkspaceAccountRef
  /** Current Safe state the row is judged against; null when the chain read failed. */
  safe: Pick<ISafeInfo, 'nonce' | 'threshold' | 'version'> | null
  /** Another live row of the same Safe holds this nonce, so at most one of them can execute. */
  hasNonceRival: boolean
  transaction: ISafeMultisigTransaction
}

/** Whether an account has a value: a testnet has none, and a value that could not be read now is `unavailable`. */
export type IWorkspaceValuationStatus = 'available' | 'unsupported' | 'unavailable'

export interface IWorkspaceValuation extends IWorkspaceAccountRef {
  status: IWorkspaceValuationStatus
  /** Set when `status` is `available`. */
  tvl?: {
    /** Value the address holds on the network of the account, in USD with two decimals. */
    usd: string
    /** When the provider value was read, ISO 8601. It can be older than the request: values are cached. */
    asOf: string
  }
  /**
   * Set when `status` is `unavailable`, and when it is `unsupported` because the account is neither a DAO nor a
   * Safe; `retryAfter` is in seconds.
   */
  error?: { code: string; retryAfter?: number }
}
