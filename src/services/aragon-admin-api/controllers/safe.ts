import { Models } from '@dbModels'
import { assertExposable } from '@errors'
import ConfigIndexerHelper from '@helpers/configIndexer'
import SafeBodyMembersModule from '@modules/safe/safeBodyMembers'
import SafeRegistrationModule from '@modules/safe/safeRegistration'
import { ErrorKeyEnum, type IQueueSafeTrack } from '@types'

const SafeAdminController = {
  /** Registers the Safe, lifting an earlier removal, and queues its first sync. */
  add: async (params: IQueueSafeTrack): Promise<true> => {
    await SafeRegistrationModule.register(params)
    return true
  },

  /** Unregisters a custom Safe. The removal sticks: a workspace cannot register it again until it is added here. */
  remove: async ({ network, address }: IQueueSafeTrack): Promise<true> => {
    assertExposable(
      !(await SafeBodyMembersModule.isTracked(address, network)),
      ErrorKeyEnum.badParams,
      400,
      'The Safe belongs to a DAO or SPP, only a custom Safe can be removed',
    )
    assertExposable(await Models.SafeAccount.untrack(network, address), ErrorKeyEnum.notFound)
    return true
  },

  /**
   * Where a Safe's tracking and first sync stand, read from the store alone: its registration, its sync stamps,
   * and how far each transfer crawler has got. A Safe that stays `synced: false` names the part that is missing -
   * no `historyBackfilledAt` for the history, a crawler behind the head for the transfers. `assetsSyncedAt: null`
   * with `transfersSyncedAt` set means the balance rescan after the crawl missed a balance. `historyTruncated`
   * means the backfill stopped at its page cap with older history left, so the transactions are `partial`.
   */
  status: async ({ network, address }: IQueueSafeTrack) => {
    const services = [
      ConfigIndexerHelper.builders.tokenDeposit(network, address),
      ConfigIndexerHelper.builders.tokenWithdraw(network, address),
      ConfigIndexerHelper.builders.nativeDeposit(network, address),
    ]
    const [account, daoSafe, progress] = await Promise.all([
      Models.SafeAccount.findOne({ id: Models.SafeAccount.buildId(network, address) }).lean(),
      SafeBodyMembersModule.isTracked(address, network),
      Models.ConfigIndexer.find(
        { network, service: { $in: services } },
        { service: 1, lastSync: 1, updatedAt: 1 },
      ).lean(),
    ])

    return {
      network,
      address,
      daoSafe,
      synced: account != null && Models.SafeAccount.isSynced(account),
      account:
        account == null
          ? null
          : {
              tracked: account.tracked,
              source: account.source,
              blocked: account.blocked,
              createdAt: account.createdAt ?? null,
              lastSeenAt: account.lastSeenAt,
              blockNumber: account.blockNumber,
              transfersSyncedAt: account.transfersSyncedAt,
              assetsSyncedAt: account.assetsSyncedAt,
              historyBackfilledAt: account.historyBackfilledAt,
              historyTruncated: account.historyTruncated ?? false,
              historyFetchedAt: account.historyFetchedAt,
              queueFetchedAt: account.queueFetchedAt,
              queueComplete: account.queueComplete,
            },
      crawlers: services.map(service => {
        const row = progress.find(item => item.service === service)
        return { service, lastSync: row?.lastSync ?? null, updatedAt: row?.updatedAt ?? null }
      }),
    }
  },
}

export default SafeAdminController
