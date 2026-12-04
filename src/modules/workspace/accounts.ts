import { Models } from '@dbModels'
import WorkspaceAccountScope from '@modules/workspace/accountScope'
import type { IWorkspaceAccountRef, IWorkspaceCoverage, IWorkspaceResource } from '@src/types/workspace'

interface IRegisteredSafe {
  assets: boolean
  synced: boolean
}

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
   * Registered Safes, keyed like `WorkspaceAccountScope.key`. `assets` once the balance rescan after a
   * transfer crawl to the chain head stored every balance, which makes its assets complete. `synced`
   * once its transfers are crawled to the head and its history backfill has completed, which makes its
   * transactions complete: native withdraws are built from history. Neither waits for the other.
   */
  async findRegisteredSafes(accounts: IWorkspaceAccountRef[]): Promise<Map<string, IRegisteredSafe>> {
    if (accounts.length === 0) return new Map()
    const rows = await Models.SafeAccount.find(
      { id: { $in: WorkspaceAccounts.safeAccountIds(accounts) }, tracked: true },
      { network: 1, safeAddress: 1, transfersSyncedAt: 1, assetsSyncedAt: 1, historyBackfilledAt: 1 },
    ).lean()
    return new Map(
      rows.map(row => [
        WorkspaceAccountScope.key({ network: row.network, address: row.safeAddress }),
        { assets: row.assetsSyncedAt != null, synced: Models.SafeAccount.isSynced(row) },
      ]),
    )
  },

  async coverage(accounts: IWorkspaceAccountRef[], resource: IWorkspaceResource): Promise<IWorkspaceCoverage[]> {
    const [daos, safes] = await Promise.all([
      WorkspaceAccounts.findDaos(accounts),
      // A Safe has no indexed proposals, so only its transfers and assets can be complete.
      resource === 'proposals' ? new Map<string, IRegisteredSafe>() : WorkspaceAccounts.findRegisteredSafes(accounts),
    ])
    return accounts.map(account => {
      const key = WorkspaceAccountScope.key(account)
      const safe = safes.get(key)
      const complete = resource === 'assets' ? safe?.assets : safe?.synced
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
