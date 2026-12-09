/**
 * Safe body reads: the shape `/v2/safe/*` emits, and the payload that carries one read from
 * `aragon-api` to `aragon-gateway`.
 *
 * Only two of the five reads a Safe body needs can come from the Safe Transaction Service at all -
 * the pending queue and the next free nonce, both of which exist offchain only. Owners, threshold,
 * version and the onchain nonce are plain contract reads, so they are served from chain and never
 * spend the shared Safe API key.
 */

import { ErrorKeyEnum } from '@src/types/error'
import { type HexAddress, type NetworksEnum } from '@src/types/networks'

/** Where a payload came from. Observability only - the client must not branch on it. */
export enum ISafeSource {
  chain = 'chain',
  safeApi = 'safe-api',
  /** Answered from what this backend already holds, without asking anyone. */
  store = 'store',
}

export enum ISafeReadKind {
  info = 'info',
  queue = 'queue',
  history = 'history',
  nextNonce = 'next-nonce',
  syncTransaction = 'sync-transaction',
}

/** How long the API waits for a workspace sync after an accepted Safe signature. */
export const SAFE_SYNC_TIMEOUT_MS = 4_500

/**
 * Failure vocabulary of `/v2/safe/*`. The values are the app's `SafeServiceErrorCode` verbatim so
 * the frontend's existing error handling needs no change. An unsupported chain is in here because
 * the app renders a dedicated state for it - it is an answer, not an error.
 */
export enum ISafeErrorCode {
  unsupportedChain = 'unsupported-chain',
  rateLimited = 'rate-limited',
  notConfigured = 'not-configured',
  invalidResponse = 'invalid-response',
  connectionError = 'connection-error',
  notFound = 'not-found',
  upstreamError = 'upstream-error',
}

export const SAFE_ERROR_KEY: Record<ISafeErrorCode, ErrorKeyEnum> = {
  [ISafeErrorCode.unsupportedChain]: ErrorKeyEnum.safeUnsupportedChain,
  [ISafeErrorCode.rateLimited]: ErrorKeyEnum.safeRateLimited,
  [ISafeErrorCode.notConfigured]: ErrorKeyEnum.safeNotConfigured,
  [ISafeErrorCode.invalidResponse]: ErrorKeyEnum.safeInvalidResponse,
  [ISafeErrorCode.connectionError]: ErrorKeyEnum.safeConnectionError,
  [ISafeErrorCode.notFound]: ErrorKeyEnum.safeNotFound,
  [ISafeErrorCode.upstreamError]: ErrorKeyEnum.safeUpstreamError,
}

export interface ISafeMeta {
  source: ISafeSource
  fetchedAt: string
  /** The fresh window lapsed and this came from the stale window. Render it, do not discard it. */
  stale: boolean
}

export interface ISafeStoreMeta extends Omit<ISafeMeta, 'fetchedAt'> {
  /** The last queue pull, null before the first one. */
  fetchedAt: string | null
  /** The stored list is missing rows the Safe holds. */
  partial: boolean
}

export interface ISafeInfo {
  /** EIP-55 checksummed. */
  address: string
  owners: string[]
  threshold: number
  version: string | null
  /** uint256 as a decimal string - a JSON number loses precision. */
  nonce: string
  modules: string[]
  guard: string | null
}

export interface ISafeConfirmation {
  owner: string
  signature: string
  signatureType?: string
  submissionDate: string
}

/**
 * The Aragon proposal a queued Safe transaction reports to, as the calldata states it - not a
 * governance outcome. The transaction may never execute, or execute after the stage advanced.
 */
export interface IAragonProposalReport {
  /** `${network}-${checksummedDaoAddress}` - the composite the app's `useDao` is keyed by. */
  daoId: string
  /** The reporting plugin: the SPP address the call targets. A proposal slug is scoped to it. */
  bodyId: string
  /** The backend `incrementalId` the app builds its URL from, not the contract's `uint256` id. */
  proposalId: number
  stageId: number
  /** `ResultType` as encoded in the call. */
  resultType: number
}

export interface ISafeMultisigTransaction {
  safeTxHash: string
  nonce: string
  /** The proposing owner. Upstream calls this `proposer`; renamed once, here. */
  from: string | null
  to: string
  value: string
  data: string | null
  operation: number
  safeTxGas: string
  baseGas: string
  gasPrice: string
  gasToken: string
  refundReceiver: string
  confirmations: ISafeConfirmation[]
  confirmationsRequired: number
  signatures: string | null
  isExecuted: boolean
  isSuccessful: boolean | null
  submissionDate: string
  /** Executed transactions only: when it executed. */
  executionDate?: string
  /** Executed transactions only: the onchain transaction that executed it. */
  transactionHash?: string
  /**
   * Present whenever the transaction's calldata decoded into one or more proposal reports; absent
   * when it is not a recognised report at all. An **empty array** therefore means "this calldata
   * claims to be a proposal report and nothing could be resolved from it" - not yet indexed,
   * refused by the body check, or the correlation read failed - which absence cannot express.
   *
   * An empty array asserts nothing about legitimacy. The calldata is queuer-chosen, so it is not a
   * claim that the Safe may report to anything, nor that a resolvable proposal exists. It means the
   * payload is a governance report this backend could not characterise, and is the weaker signal of
   * the two - never render it as a pending-but-valid link.
   *
   * Entries are in calldata order (MultiSend order for a batch), duplicates are preserved rather
   * than collapsed, and each entry carries its own `daoId`: one row can span DAOs.
   */
  aragonReports?: IAragonProposalReport[]
}

export interface ISafeQueue {
  count: number
  next: string | null
  previous: string | null
  results: ISafeMultisigTransaction[]
}

export interface ISafeNextNonce {
  nextNonce: string
  currentNonce: string
}

export type ISafeInfoResponse = ISafeInfo & { meta: ISafeMeta }
export type ISafeQueueResponse = ISafeQueue & { meta: ISafeMeta }
export type ISafeNextNonceResponse = ISafeNextNonce & { meta: ISafeMeta }

/**
 * Liveness of a stored Safe transaction. `executed` needs the execution event or a history page
 * naming it; `superseded` is a rival of an executed row, or any live row below the Safe's nonce.
 * `removed` was deleted from the transaction service offchain and may still be executable with
 * signatures already shared elsewhere.
 */
export enum ISafeTransactionState {
  live = 'live',
  superseded = 'superseded',
  executed = 'executed',
  removed = 'removed',
}

export enum ISafeCacheKind {
  cache = 'cache',
  budget = 'budget',
}

export interface ISafeHistoryFilters {
  limit: number
  offset: number
  to?: string
  nonceGte?: string
  nonceLte?: string
}

/** One cached Safe API page read: what to ask upstream and how long the answer stays good. */
export interface ISafePageRequest {
  network: NetworksEnum
  address: string
  kind: ISafeReadKind
  keySuffix: string
  params: Record<string, unknown>
  cacheTtl: number
  staleWindow: number
  /** Fetch even when a fresh entry exists. Only the sync's removal re-read needs it; the fetch still writes the cache and still fails open on stale. */
  bypassCache?: boolean
}

/** The sync stamps of a tracked Safe as epoch millis, zero when never pulled. */
export interface ISafeSyncAccount {
  id: string
  queueFetchedAt: number
  historyFetchedAt: number
}

/** A tracked Safe to bring up to date: the first queue page, then `historyPages` history pages, one when absent. */
export interface IQueueSafeSync {
  network: NetworksEnum
  /** Checksummed. */
  address: string
  historyPages?: number
}

/** Who registered a Safe for tracking. A row registered before this was recorded holds null and reads as admin. */
export enum ISafeAccountSource {
  admin = 'admin',
  workspace = 'workspace',
}

/** What `POST /v2/workspaces/track` did with one account. */
export enum ISafeRegistrationStatus {
  /** An indexed DAO. It needs no registration. */
  dao = 'dao',
  /** Registered before this request, by an admin or an earlier workspace. */
  tracked = 'tracked',
  /** Registered by this request. Its first sync has been queued. */
  registered = 'registered',
  /** A Safe this request could not register this hour. Asking again after `retryAfter` registers it. */
  deferred = 'deferred',
  /** Not a Safe, a chain with no Safe transaction service, or a Safe an admin removed. Asking again changes nothing. */
  unsupported = 'unsupported',
  /** The Safe check or the job queue failed right now. Asking again may register it. */
  unavailable = 'unavailable',
}

export interface ISafeRegistrationResult {
  network: NetworksEnum
  /** Checksummed. */
  address: string
  status: ISafeRegistrationStatus
  /** Seconds to wait before asking again, for `deferred` and a rate-limited `unavailable`. */
  retryAfter?: number
  /** Why the Safe check failed, for `unsupported` and `unavailable` when a Safe error says so. */
  error?: { code: string }
}

/** A registered Safe whose transfer crawl reached the head, to read and store every balance of. */
export interface IQueueSafeAssets {
  network: NetworksEnum
  /** Checksummed. */
  address: HexAddress
}

/** A registered Safe to start tracking. */
export interface IQueueSafeTrack {
  network: NetworksEnum
  /** Checksummed. */
  address: HexAddress
  /**
   * Re-run the first sync of a Safe that never finished it. Skips the history backfill when one
   * already completed, so a repair costs no Safe API budget for a Safe whose backfill ran.
   */
  repair?: boolean
}

export interface IQueueSafeRead {
  sentAt: number
  network: NetworksEnum
  /** Checksummed. The upstream service answers 422 for any other form. */
  address: string
  kind: ISafeReadKind
  limit?: number
  offset?: number
  /** Queue and history: narrow to transactions aimed at one target, checksummed. */
  to?: string
  /** History only: inclusive nonce window, decimal strings to preserve uint256 precision. */
  nonceGte?: string
  nonceLte?: string
  /** Required only for a transaction sync. */
  safeTxHash?: string
}

/**
 * A gateway handler cannot throw across RabbitMQ, so it answers with the failure instead and the
 * controller turns it back into a status. Mirrors `ICrossChainGasQueueError`.
 */
export interface ISafeReadError {
  safeError: {
    code: ISafeErrorCode
    error: string
    status: number
    retryAfter?: number
  }
}

export type ISafeReadResult =
  | ISafeInfoResponse
  | ISafeQueueResponse
  | ISafeNextNonceResponse
  | { synced: true }
  | ISafeReadError
