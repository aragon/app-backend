import { Models } from '@dbModels'
import WorkspaceAccountScope from '@modules/workspace/accountScope'
import type { IWorkspaceAccountRef, IWorkspaceCoverage, IWorkspaceResource } from '@src/types/workspace'

const WorkspaceAccounts = {
  async findDaos(accounts: IWorkspaceAccountRef[]) {
    if (accounts.length === 0) return new Map<string, { name?: string }>()
    const daos = await Models.Dao.find(WorkspaceAccountScope.filter(accounts, 'address'), {
      address: 1,
      network: 1,
      name: 1,
    }).lean()
    return new Map<string, { name?: string }>(
      daos.map((dao: IWorkspaceAccountRef & { name?: string }) => [WorkspaceAccountScope.key(dao), dao]),
    )
  },

  /**
   * Registered Safes, keyed like `WorkspaceAccountScope.key`. `synced` once a transfer crawl has
   * reached the chain head: from then on its transfers and assets are as complete as a DAO's.
   */
  async findRegisteredSafes(accounts: IWorkspaceAccountRef[]): Promise<Map<string, { synced: boolean }>> {
    if (accounts.length === 0) return new Map()
    const rows = await Models.SafeAccount.find(
      { ...WorkspaceAccountScope.filter(accounts, 'safeAddress'), tracked: true },
      { network: 1, safeAddress: 1, transfersSyncedAt: 1 },
    ).lean()
    return new Map(
      rows.map(row => [
        WorkspaceAccountScope.key({ network: row.network, address: row.safeAddress }),
        { synced: row.transfersSyncedAt != null },
      ]),
    )
  },

  async coverage(accounts: IWorkspaceAccountRef[], resource: IWorkspaceResource): Promise<IWorkspaceCoverage[]> {
    const [daos, safes] = await Promise.all([
      WorkspaceAccounts.findDaos(accounts),
      // A Safe has no indexed proposals, so only its transfers and assets can be complete.
      resource === 'proposals'
        ? new Map<string, { synced: boolean }>()
        : WorkspaceAccounts.findRegisteredSafes(accounts),
    ])
    return accounts.map(account => {
      const key = WorkspaceAccountScope.key(account)
      return {
        account,
        resource,
        source: 'index',
        // A DAO record establishes indexing support, not that its index is caught up to chain head.
        // Other addresses can have stored rows, but we cannot assert complete collection coverage.
        status: daos.has(key) || safes.get(key)?.synced ? 'available' : 'unverified',
      }
    })
  },
}

export default WorkspaceAccounts
