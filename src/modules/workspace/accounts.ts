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
   * `SafeAccount` ids for the accounts, so a lookup hits the unique `id` index rather than scanning a
   * network per `{ network, safeAddress }` branch. Addresses arrive checksummed - the schema's
   * `joiAddress` and `WorkspaceAccountScope.normalize` both apply `getAddress` - as every stored id is.
   */
  safeAccountIds(accounts: IWorkspaceAccountRef[]): string[] {
    return accounts.map(({ network, address }) => Models.SafeAccount.buildId(network, address))
  },

  /**
   * Registered Safes, keyed like `WorkspaceAccountScope.key`. `transfers` once a transfer crawl has
   * reached the chain head, which makes its assets complete. `synced` once its history backfill has
   * completed too, which makes its transactions complete: native withdraws are built from history.
   */
  async findRegisteredSafes(
    accounts: IWorkspaceAccountRef[],
  ): Promise<Map<string, { transfers: boolean; synced: boolean }>> {
    if (accounts.length === 0) return new Map()
    const rows = await Models.SafeAccount.find(
      { id: { $in: WorkspaceAccounts.safeAccountIds(accounts) }, tracked: true },
      { network: 1, safeAddress: 1, transfersSyncedAt: 1, historyBackfilledAt: 1 },
    ).lean()
    return new Map(
      rows.map(row => [
        WorkspaceAccountScope.key({ network: row.network, address: row.safeAddress }),
        { transfers: row.transfersSyncedAt != null, synced: Models.SafeAccount.isSynced(row) },
      ]),
    )
  },

  async coverage(accounts: IWorkspaceAccountRef[], resource: IWorkspaceResource): Promise<IWorkspaceCoverage[]> {
    const [daos, safes] = await Promise.all([
      WorkspaceAccounts.findDaos(accounts),
      // A Safe has no indexed proposals, so only its transfers and assets can be complete.
      resource === 'proposals'
        ? new Map<string, { transfers: boolean; synced: boolean }>()
        : WorkspaceAccounts.findRegisteredSafes(accounts),
    ])
    return accounts.map(account => {
      const key = WorkspaceAccountScope.key(account)
      const safe = safes.get(key)
      const complete = resource === 'assets' ? safe?.transfers : safe?.synced
      return {
        account,
        resource,
        source: 'index',
        // A DAO record establishes indexing support, not that its index is caught up to chain head.
        // Other addresses can have stored rows, but we cannot assert complete collection coverage.
        status: daos.has(key) || complete ? 'available' : 'unverified',
      }
    })
  },
}

export default WorkspaceAccounts
