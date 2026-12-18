import { SafeNativeEvents } from '@artifacts/Safe'
import { Models } from '@dbModels'
import { DaoTransferHandler } from '@handlers/daoTransferHanlder'
import RabbitMQHelper from '@helpers/rabbitMQ'
import ProxyWeb3Provider from '@modules/proxyProvider'
import SafeBodyMembersModule from '@modules/safe/safeBodyMembers'
import SafeDaoAssociationsModule from '@modules/safe/safeDaoAssociations'
import SafeNativeTransfersModule from '@modules/safe/safeNativeTransfers'
import { EnumQueueName, type HexAddress, type IQueueSafeTrack, type NetworksEnum } from '@types'
import { Interface } from 'ethers'

const safeReceivedTopic = new Interface(SafeNativeEvents.abi).getEvent('SafeReceived')?.topicHash!

/**
 * A tracked Safe whose creation block no explorer could give yet. An explorer indexes a contract a factory
 * deployed only some time after its block - a minute or more - while a workspace registers a new Safe within
 * seconds of it. Thrown, not answered with nothing, so the transfer job fails and the queue's retry asks again
 * once the explorer caught up.
 */
export class SafeCreationBlockError extends Error {
  constructor(
    readonly network: NetworksEnum,
    readonly address: HexAddress,
  ) {
    super(`No creation block for the Safe ${address} on ${network} yet`)
    this.name = 'SafeCreationBlockError'
  }
}

const SafeTrackingModule = {
  nativeDepositEvent: {
    event: 'SafeReceived',
    topic: safeReceivedTopic,
    config: [{ abi: SafeNativeEvents.abi, handler: DaoTransferHandler.incomingNativeDeposits }],
  },

  /** Every step is safe to repeat, so a repair runs the same path; only the backfill is skipped when done. */
  async start({ network, address, repair }: IQueueSafeTrack): Promise<void> {
    // The Safe can be removed before this job runs.
    const row = await Models.SafeAccount.findTracked(network, address)
    if (!row) return
    await SafeBodyMembersModule.seedSafe(network, address)
    // A Safe that was a DAO body before it was registered already has its executions stored.
    await SafeNativeTransfersModule.sync(network, address)
    // Not `historyFetchedAt`: any one-page poll moves it, so it does not prove the backfill ran.
    if (!repair || !row.historyBackfilledAt) await SafeDaoAssociationsModule.queueBackfill(network, address, true)
    await SafeTrackingModule.queueTransfers(network, address, true)
  },

  /**
   * The tracked Safe to crawl from its creation block, or null when the Safe is not tracked: nothing to sync.
   * Throws `SafeCreationBlockError` when it is tracked but no explorer knows its creation block yet.
   */
  async holder(
    network: NetworksEnum,
    address: HexAddress,
  ): Promise<{ id: string; address: HexAddress; network: NetworksEnum; blockNumber: number } | null> {
    const row = await Models.SafeAccount.findTracked(network, address)
    if (!row) return null

    const blockNumber = row.blockNumber ?? (await SafeTrackingModule._creationBlock(network, address))
    if (!blockNumber) throw new SafeCreationBlockError(network, address)
    return { id: row.id, address: row.safeAddress, network: row.network, blockNumber }
  },

  async queueTransfers(network: NetworksEnum, address: HexAddress, throwOnError = false): Promise<void> {
    await RabbitMQHelper.sendMessage(
      EnumQueueName.daoTransactions,
      {
        id: `${network}-${address}`,
        params: { daoAddress: address, network },
      },
      { throwOnError },
    )
    await RabbitMQHelper.sendMessage(
      EnumQueueName.daoAssets,
      {
        id: `${network}-${address}-native`,
        params: { address, network, native: true },
      },
      { throwOnError },
    )
  },

  async trackedAddresses(network: NetworksEnum): Promise<Map<string, HexAddress>> {
    const tracked = new Map<string, HexAddress>()
    for (const { safeAddress } of await Models.SafeAccount.findAllTracked(network)) {
      tracked.set(safeAddress.toLowerCase(), safeAddress)
    }
    return tracked
  },

  async onExecution(network: NetworksEnum, address: HexAddress): Promise<void> {
    if (await Models.SafeAccount.findTracked(network, address)) {
      await SafeTrackingModule.queueTransfers(network, address)
    }
  },

  async _creationBlock(network: NetworksEnum, address: HexAddress): Promise<number | null> {
    const creation = await ProxyWeb3Provider.fetchContractCreation({ address, network })
    const blockNumber = Number(creation.blockNumber)
    if (!blockNumber) return null

    await Models.SafeAccount.updateOne({ id: Models.SafeAccount.buildId(network, address) }, { $set: { blockNumber } })
    return blockNumber
  },
}

export default SafeTrackingModule
