import DaoController from '@api/controllers/dao'
import SafeController from '@api/controllers/safe'
import { Models } from '@dbModels'
import type Transaction from '@models/schema/transaction'
import ModelUtils from '@models/utils/models'
import SafeReadRequestModule from '@modules/safe/safeReadRequest'
import SafeRegistrationModule from '@modules/safe/safeRegistration'
import SafeTransactionsModule from '@modules/safe/safeTransactions'
import ValuationModule from '@modules/valuation'
import WorkspaceAccountScope from '@modules/workspace/accountScope'
import WorkspaceAccounts from '@modules/workspace/accounts'
import WorkspaceGovernances from '@modules/workspace/governances'
import WorkspaceMembers from '@modules/workspace/members'
import WorkspacePendingTransactions from '@modules/workspace/pendingTransactions'
import WorkspaceSuggestions from '@modules/workspace/suggestions'
import WorkspaceTodo from '@modules/workspace/todo'
import type {
  IWorkspaceAccount,
  IWorkspaceAccountRef,
  IWorkspaceAccountSuggestion,
  IWorkspaceCoverage,
  IWorkspaceMember,
  IWorkspaceQuery,
  IWorkspaceTodoQuery,
} from '@src/types/workspace'
import {
  type HexAddress,
  type IAssetExtraParams,
  type IPaginatedResult,
  type IPaginationParams,
  type IProposalExtraParams,
  ISafeErrorCode,
  type ITransactionExtraParams,
  ITransactionType,
} from '@types'
import { mapLimit } from 'async'

function queryScope(query: IWorkspaceQuery<{ network?: IWorkspaceAccountRef['network'] }>) {
  return WorkspaceAccountScope.normalize(query.accounts).filter(
    account => !query.filters.network || account.network === query.filters.network,
  )
}

const WorkspaceController = {
  async getSuggestions(
    address: HexAddress,
    pagination: IPaginationParams,
  ): Promise<IPaginatedResult<IWorkspaceAccountSuggestion>> {
    const memberPairs = await DaoController.getDaosOfMemberInNetwork(address)
    const daos = await Models.Dao.findActiveByCreatorOrDaos(address, memberPairs)
    return WorkspaceSuggestions.getPage(WorkspaceSuggestions.listCreatorsFirst(daos, address), pagination)
  },

  async getAccounts({
    accounts: rawAccounts,
  }: {
    accounts: IWorkspaceAccountRef[]
  }): Promise<{ data: IWorkspaceAccount[] }> {
    const accounts = WorkspaceAccountScope.normalize(rawAccounts)
    const [daos, registered] = await Promise.all([
      WorkspaceAccounts.findDaos(accounts),
      WorkspaceAccounts.findRegisteredSafes(accounts),
    ])
    const data = await mapLimit<IWorkspaceAccountRef, IWorkspaceAccount>(accounts, 4, async account => {
      const dao = daos.get(WorkspaceAccountScope.key(account))
      if (dao) return { ...account, type: 'dao', status: 'available', indexed: true, name: dao.name ?? null }

      try {
        const safe = await SafeController.getInfo(account.network, account.address)
        const registration = registered.get(WorkspaceAccountScope.key(account))
        return {
          ...account,
          type: 'safe',
          status: 'available',
          indexed: !!registration?.synced,
          tracked: !!registration,
          assetsIndexed: !!registration?.assets,
          safe,
        }
      } catch (error) {
        const safeError = SafeReadRequestModule.getError(error)
        if (!safeError) throw error
        return {
          ...account,
          type: 'unknown',
          status: [ISafeErrorCode.notFound, ISafeErrorCode.unsupportedChain].includes(safeError.code)
            ? 'unsupported'
            : 'unavailable',
          indexed: false,
          error: { code: safeError.code, retryAfter: safeError.retryAfter },
        }
      }
    })
    return { data }
  },

  /**
   * Register every Safe of the workspace not tracked yet. Idempotent, so the app calls it on each open.
   * `caller` is who asked, as `ClientIpHelper.callerKey` gives it: new registrations count against its limit.
   */
  async track({ accounts: rawAccounts }: { accounts: IWorkspaceAccountRef[] }, caller: string) {
    const accounts = WorkspaceAccountScope.normalize(rawAccounts).map(({ network, address }) => ({
      network,
      address: address as HexAddress,
    }))
    return { data: await SafeRegistrationModule.ensure(accounts, caller) }
  },

  /**
   * Total value of the wallet behind each account, for accounts the backend may not index. Only DAOs and Safes are
   * valued, so the accounts are resolved first, as `getAccounts` resolves them. `caller` is who asked: its provider
   * calls count against its hourly limit, as `ClientIpHelper.callerKey` gives it.
   */
  async getValuations({ accounts }: { accounts: IWorkspaceAccountRef[] }, caller: string) {
    const resolved = (await WorkspaceController.getAccounts({ accounts })).data
    return { data: await ValuationModule.resolve(resolved, caller) }
  },

  async getGovernances({ accounts: rawAccounts }: { accounts: IWorkspaceAccountRef[] }) {
    const accounts = WorkspaceAccountScope.normalize(rawAccounts)
    const resolved = (await WorkspaceController.getAccounts({ accounts })).data
    const data = await WorkspaceGovernances.resolve(accounts, resolved)
    const coverage: IWorkspaceCoverage[] = resolved.map(account => ({
      account: { network: account.network, address: account.address },
      resource: 'governances',
      source: account.type === 'safe' ? 'safe' : 'index',
      status: account.status,
    }))
    return { data, coverage, partial: coverage.some(item => item.status !== 'available') }
  },

  async getAssets(query: IWorkspaceQuery<IAssetExtraParams>) {
    const accounts = queryScope(query)
    const [result, coverage] = await Promise.all([
      Models.Asset.findWithPagination({ accounts, extraParams: query.filters, paginationParams: query.pagination }),
      WorkspaceAccounts.coverage(accounts, 'assets'),
    ])
    return { ...result, coverage, partial: coverage.some(item => item.status !== 'available') }
  },

  async getTransactions(query: IWorkspaceQuery<ITransactionExtraParams>) {
    const accounts = queryScope(query)
    const selected = new Set(accounts.map(WorkspaceAccountScope.key))
    const { coverage, stale, tracked } = await WorkspacePendingTransactions.coverage(accounts)
    const match = WorkspacePendingTransactions.match(tracked, query.filters, query.pagination.search)
    const pending = match ? { pipeline: WorkspacePendingTransactions.pipeline(match), match } : undefined
    const result = await Models.Transaction.findWithPagination({
      accounts,
      extraParams: query.filters,
      paginationParams: query.pagination,
      pending,
    })
    for (const { network, address } of stale) SafeTransactionsModule.queuePull(network, address)
    const data = result.data.map((transaction: Transaction) => ({
      ...transaction.filterKeys(),
      id: transaction.id,
      account: { network: transaction.network, address: transaction.daoAddress },
      // Preserve account activity rows; event-level merging needs native-transfer identity as well.
      internal:
        transaction.type !== ITransactionType.execution &&
        selected.has(WorkspaceAccountScope.key({ network: transaction.network, address: transaction.fromAddress })) &&
        selected.has(WorkspaceAccountScope.key({ network: transaction.network, address: transaction.toAddress })),
    }))
    return { ...result, data, coverage, partial: coverage.some(item => item.status !== 'available') }
  },

  async getProposals(query: IWorkspaceQuery<IProposalExtraParams> & { plugins?: IWorkspaceAccountRef[] }) {
    const accounts = queryScope(query)
    const [result, coverage] = await Promise.all([
      Models.Proposal.findWithPagination({
        accounts,
        plugins: query.plugins,
        extraParams: { ...query.filters, daoInfo: true },
        paginationParams: query.pagination,
      }),
      WorkspaceAccounts.coverage(accounts, 'proposals'),
    ])
    return { ...result, coverage, partial: coverage.some(item => item.status !== 'available') }
  },

  async getMembers(
    query: IWorkspaceQuery<{
      network?: IWorkspaceAccountRef['network']
      memberAddress?: string
      governanceAddress?: string
      role?: 'member' | 'owner'
    }> & { governances?: IWorkspaceAccountRef[] },
  ) {
    const accounts = queryScope(query)
    const resolved = (await WorkspaceController.getAccounts({ accounts })).data
    const { data: rawData, failedDaoKeys, truncatedDaoKeys } = await WorkspaceMembers.read(accounts, resolved)
    const search = query.pagination.search?.toLowerCase()
    const memberAddress = query.filters.memberAddress?.toLowerCase()
    const governanceAddress = query.filters.governanceAddress?.toLowerCase()
    const governances = new Set(query.governances?.map(WorkspaceAccountScope.key))
    const filtered = rawData
      .map(member => ({
        ...member,
        memberships: member.memberships.filter(
          membership =>
            (!query.filters.role || membership.role === query.filters.role) &&
            (!governanceAddress || membership.governance.address.toLowerCase() === governanceAddress) &&
            (governances.size === 0 ||
              governances.has(
                WorkspaceAccountScope.key({
                  network: membership.account.network,
                  address: membership.governance.address,
                }),
              )),
        ),
      }))
      .filter(member => member.memberships.length > 0)
      .filter(member => !memberAddress || member.address.toLowerCase() === memberAddress)
      .filter(member => !search || member.address.toLowerCase().includes(search))
      .sort((left, right) => {
        const compared = `${left.network}:${left.address.toLowerCase()}`.localeCompare(
          `${right.network}:${right.address.toLowerCase()}`,
        )
        return query.pagination.order === 'desc' ? -compared : compared
      })

    const pageSize = query.pagination.pageSize ?? 10
    const page = query.pagination.page ?? 1
    const start = (page - 1) * pageSize
    const data = filtered.slice(start, start + pageSize) as IWorkspaceMember[]
    const coverage = resolved.map(account => {
      const key = WorkspaceAccountScope.key(account)
      const status =
        account.status !== 'available'
          ? account.status
          : failedDaoKeys.has(key)
            ? 'unavailable'
            : truncatedDaoKeys.has(key)
              ? 'partial'
              : 'available'
      return {
        account: { network: account.network, address: account.address },
        resource: 'members',
        source: account.type === 'safe' ? 'safe' : 'index',
        status,
      }
    })

    return {
      ...ModelUtils.paginateResponse(data, page, pageSize, filtered.length),
      coverage,
      partial: coverage.some(item => item.status !== 'available'),
    }
  },

  // What the member can still act on: active proposals not yet voted on across the DAO accounts,
  // and live Safe transactions not yet confirmed across the Safe accounts they own.
  async getTodo(query: IWorkspaceTodoQuery) {
    const accounts = WorkspaceAccountScope.normalize(query.accounts).filter(
      account => !query.filters.network || account.network === query.filters.network,
    )
    return WorkspaceTodo.read(accounts, query.memberAddress)
  },
}

export default WorkspaceController
