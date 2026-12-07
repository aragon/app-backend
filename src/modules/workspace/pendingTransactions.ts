import { Models } from '@dbModels'
import type SafeAccount from '@models/schema/safeAccount'
import type SafeTransaction from '@models/schema/safeTransaction'
import ModelUtils from '@models/utils/models'
import SafeTransactionsModule from '@modules/safe/safeTransactions'
import SafeBodyMembersModule from '@modules/safe/safeBodyMembers'
import WorkspaceAccountScope from '@modules/workspace/accountScope'
import WorkspaceAccounts from '@modules/workspace/accounts'
import { getSafeShortName } from '@src/types/safeNetwork'
import type { IWorkspaceAccountRef, IWorkspaceCoverage } from '@src/types/workspace'
import {
  type HexAddress,
  ISafeTransactionState,
  type ITransactionExtraParams,
  ITransactionSide,
  ITransactionType,
} from '@types'
import type { PipelineStage, QueryFilter } from 'mongoose'

const WorkspacePendingTransactions = {
  /**
   * Coverage of the pending Safe transactions of each tracked Safe, with the index coverage for every
   * other account. A Safe is tracked when a DAO uses it as a body or process, or when it is registered.
   *
   * With `transfers`, the list also holds a registered Safe's transfers and native withdraws, so it is
   * complete only once its first sync is - transfers crawled to the head and history backfilled, as the
   * index coverage reports it. Until then a registered Safe is `unverified`; once synced, one whose
   * backfill stopped at the page cap with older history left is `partial`. A DAO's Safe keeps the
   * queue's status, as it always has - its pending rows are what the list has always covered for it -
   * marked `stale` until its sync is done; that `stale` queues no queue pull. Without `transfers` - the
   * to-do list, which holds pending rows only - the queue's freshness alone decides for every Safe.
   */
  async coverage(
    accounts: IWorkspaceAccountRef[],
    { transfers = true }: { transfers?: boolean } = {},
  ): Promise<{ coverage: IWorkspaceCoverage[]; stale: IWorkspaceAccountRef[]; tracked: IWorkspaceAccountRef[] }> {
    const [rows, indexed, daoSafeFlags] = await Promise.all([
      Models.SafeAccount.find({ id: { $in: WorkspaceAccounts.safeAccountIds(accounts) } })
        .select('network safeAddress queueFetchedAt queueComplete tracked historyTruncated')
        .lean(),
      WorkspaceAccounts.coverage(accounts, 'transactions'),
      Promise.all(
        accounts.map(account => SafeBodyMembersModule.isTracked(account.address as HexAddress, account.network)),
      ),
    ])
    const safes = new Map<
      string,
      Pick<SafeAccount, 'queueFetchedAt' | 'queueComplete' | 'tracked' | 'historyTruncated'>
    >(rows.map(row => [WorkspaceAccountScope.key({ network: row.network, address: row.safeAddress }), row]))
    const stale: IWorkspaceAccountRef[] = []
    const tracked: IWorkspaceAccountRef[] = []
    const coverage: IWorkspaceCoverage[] = accounts.map((account, index) => {
      const safe = safes.get(WorkspaceAccountScope.key(account))
      const daoSafe = daoSafeFlags[index]
      if (!daoSafe && !safe?.tracked) return indexed[index]
      tracked.push(account)
      if (!getSafeShortName(account.network)) {
        return { account, resource: 'transactions', source: 'safe', status: 'unsupported' }
      }

      const freshness = SafeTransactionsModule.freshnessOf(safe ?? null)
      if (freshness.stale) stale.push(account)
      const synced = !transfers || indexed[index].status === 'available'
      // A registered Safe whose backfill stopped at the page cap misses its oldest executions and the
      // native withdraws built from them. The to-do list holds pending rows only, so it is not affected.
      const truncated = transfers && safe?.tracked === true && safe.historyTruncated === true
      return {
        account,
        resource: 'transactions',
        source: 'safe',
        status: !synced && !daoSafe ? 'unverified' : freshness.partial || truncated ? 'partial' : 'available',
        ...((freshness.stale || (daoSafe && !synced)) && { stale: true }),
      }
    })
    return { coverage, stale, tracked }
  },

  match(
    accounts: IWorkspaceAccountRef[],
    filters: ITransactionExtraParams,
    search?: string,
  ): QueryFilter<SafeTransaction> | null {
    if (
      !accounts.length ||
      (filters.type && filters.type !== ITransactionType.execution) ||
      (filters.side && filters.side !== ITransactionSide.execution) ||
      filters.tokenAddress
    ) {
      return null
    }

    return {
      ...WorkspaceAccountScope.filter(accounts, 'safeAddress'),
      ...ModelUtils.createFilter({ search }, ['safeTxHash', 'from', 'safeAddress']),
      state: ISafeTransactionState.live,
      ...(filters.network && { network: filters.network }),
      ...(filters.fromAddress && { from: filters.fromAddress }),
      ...(filters.toAddress && { safeAddress: filters.toAddress }),
    }
  },

  pipeline(match: QueryFilter<SafeTransaction>): PipelineStage[] {
    return [
      { $match: match },
      {
        $project: {
          _id: 0,
          id: 1,
          status: { $literal: 'pending' },
          network: 1,
          daoAddress: '$safeAddress',
          type: { $literal: ITransactionType.execution },
          side: { $literal: ITransactionSide.execution },
          source: { $literal: 'safe' },
          fromAddress: '$from',
          toAddress: '$safeAddress',
          value: { $literal: '0' },
          amountUsd: { $literal: '0' },
          transactionHash: { $literal: null },
          blockNumber: { $literal: null },
          blockTimestamp: { $literal: null },
          transactionIndex: { $literal: null },
          logIndex: { $literal: null },
          isSuccessful: { $literal: null },
          safeTxHash: 1,
          nonce: 1,
          submittedAt: {
            $floor: {
              $divide: [
                { $toLong: { $convert: { input: '$submissionDate', to: 'date', onError: null, onNull: null } } },
                1000,
              ],
            },
          },
          confirmations: { $size: '$confirmations' },
          confirmationsRequired: 1,
          actionCount: { $size: '$rawActions' },
          rank: { $literal: 0 },
          pendingNonceLength: { $strLenCP: '$nonce' },
          pendingNonce: '$nonce',
        },
      },
    ]
  },
}

export default WorkspacePendingTransactions
