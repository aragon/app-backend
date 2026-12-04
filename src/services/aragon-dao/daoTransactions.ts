import { DAO } from '@artifacts/dao'
import { DaoV2 } from '@artifacts/daoV2'
import { ERC20 } from '@artifacts/ERC20'
import { ERC721 } from '@artifacts/ERC721'
import { Models } from '@dbModels'
import { DaoExecutionHandler } from '@handlers/daoExecutionHandler'
import { DaoTransferHandler } from '@handlers/daoTransferHanlder'
import ConfigIndexerHelper from '@helpers/configIndexer'
import logger from '@logger'
import type Dao from '@models/schema/dao'
import { BlockchainLogCrawler } from '@modules/crawlers'
import DbTx from '@modules/dbTx'
import SafeNativeTransfersModule from '@modules/safe/safeNativeTransfers'
import SafeTrackingModule from '@modules/safe/safeTracking'
import { DaoAssets } from '@services/aragon-dao/daoAssets'
import {
  type HexAddress,
  IDaoTransferLogs,
  type IQueueDaoTransactions,
  ITransactionType,
  NetworksEnum,
  TokenTransfer,
} from '@types'
import { Interface, zeroPadValue } from 'ethers'

const llo = logger.logMeta.bind(null, { service: 'service:aragon-dao:DaoTransactions' })

const daoInterface = new Interface(DAO.abi)
const daoV2Interface = new Interface(DaoV2.abi)
const nativeTokenDepositedTopic = daoInterface.getEvent(IDaoTransferLogs.NativeTokenDeposited)?.topicHash!
const executedTopic = daoInterface.getEvent(IDaoTransferLogs.Executed)?.topicHash!
const executedV2Topic = daoV2Interface.getEvent(IDaoTransferLogs.Executed)?.topicHash!
const erc20Interface = new Interface(ERC20.abi)
const erc20TransferTopic = erc20Interface.getEvent(TokenTransfer.Transfer)?.topicHash!

/**
 * A registered Safe's transfer crawl ended with a crawler stopped short of the head. Thrown so the queue's bounded
 * retry runs the job again, and carries which crawlers stopped for the log.
 */
export class SafeCrawlStoppedError extends Error {
  readonly stopped: Array<{ logService: string | null; errors: number }>

  constructor(crawlers: BlockchainLogCrawler[]) {
    const stopped = crawlers.map(crawler => ({
      logService: crawler.parseCrawlerInfoLog().logService ?? null,
      errors: crawler.crawlSetting.nbError,
    }))
    super(`Safe transfer crawl stopped short: ${stopped.map(item => item.logService).join(', ')}`)
    this.name = 'SafeCrawlStoppedError'
    this.stopped = stopped
  }
}

/**
 * A registered Safe's balance rescan could not store every balance. Thrown so the queue's bounded retry runs the
 * job again, and carries the tokens it missed - the zero address for the native balance - for the log.
 */
export class SafeAssetSyncError extends Error {
  readonly failed: HexAddress[]

  constructor(failed: HexAddress[]) {
    super(`Safe balance rescan missed ${failed.length} balance(s): ${failed.join(', ')}`)
    this.name = 'SafeAssetSyncError'
    this.failed = failed
  }
}

/** Holders with a job running in this process, by `network-address`. */
const running = new Set<string>()

export const DaoTransactions = {
  nativeDepositEvent: {
    event: IDaoTransferLogs.NativeTokenDeposited,
    topic: nativeTokenDepositedTopic,
    config: [{ abi: DAO.abi, handler: DaoTransferHandler.incomingNativeDeposits }],
  },

  /**
   * One job per holder at a time: a refresh saving progress can write back the cursors a reset has
   * just deleted, and the reset then starts from them. A reset that meets a running job throws, so
   * the queue retries it; a refresh skips, the running job already crawls to head.
   */
  start: async (params: IQueueDaoTransactions) => {
    const key = `${params.network}-${params.daoAddress.toLowerCase()}`
    if (running.has(key)) {
      if (params.reset || params.resetExecutions) throw new Error('A transfers job for this holder is running')
      return
    }

    running.add(key)
    try {
      await DaoTransactions._run(params)
    } finally {
      running.delete(key)
    }
  },

  _run: async ({ daoAddress, network, reset, resetExecutions }: IQueueDaoTransactions) => {
    // Set once the holder is known to be a registered Safe, whose first sync waits on this crawl.
    let isSafe = false
    try {
      const startTime = Date.now()
      logger.verbose('Start DaoTransactions', llo({ daoAddress, startTime }))

      const daoDb = await Models.Dao.findByAddress(daoAddress, network)
      const holder = daoDb ?? (await SafeTrackingModule.holder(network, daoAddress))
      if (!holder) return
      isSafe = daoDb == null
      const nativeDepositEvent = daoDb ? DaoTransactions.nativeDepositEvent : SafeTrackingModule.nativeDepositEvent

      if (resetExecutions && daoDb) {
        await DaoTransactions.resetExecutions({ daoAddress, network })
        await DaoTransactions.crawlExecutions(daoDb).crawl()

        const duration = Date.now() - startTime
        logger.verbose(
          'End DaoTransactions executions reindex',
          llo({ daoId: daoDb.id, daoAddress, duration: `${duration}ms` }),
        )
        return
      }

      if (reset) {
        await DaoTransactions.resetTransactions({ daoAddress, network })
        // No crawler brings back a Safe's native withdraws, they come from its stored executions.
        if (!daoDb) await SafeNativeTransfersModule.sync(holder.network, holder.address)
      }

      // deposit - ERC20/ERC721 transfers to DAO (any token contract)
      const crawlerIncomingTokenTransfers = new BlockchainLogCrawler({
        isTopicObject: true,
        network: holder.network,
        events: [
          {
            event: TokenTransfer.Transfer, // ERC20/ERC721 Transfer event where DAO is receiver
            topic: [
              erc20TransferTopic, // Transfer event signature
              null, // from address (any address can send)
              zeroPadValue(holder.address, 32), // to address (DAO as receiver)
            ],
            config: [
              {
                abi: ERC20.abi,
                handler: DaoTransferHandler.incomingErc20Transfer,
              },
              {
                abi: ERC721.abi,
                handler: DaoTransferHandler.incomingErc721Transfer,
              },
            ],
          },
        ],
        fromBlock: holder.blockNumber,
        onError: async (error: any, log: any) => {
          logger.error('Error crawling transfer events', llo({ error, log }))
        },
        logService: ConfigIndexerHelper.builders.tokenDeposit(holder.network, holder.address),
        stopOnError: true,
      })

      // deposit - Native token deposits to DAO contract
      const crawlerIncomingNativeDeposits = new BlockchainLogCrawler({
        network: holder.network,
        events: [nativeDepositEvent],
        address: [holder.address], // Listen only to DAO contract for native deposits
        fromBlock: holder.blockNumber,
        onError: async (error: any, log: any) => {
          logger.error('Error crawling native deposit events', llo({ error, log }))
        },
        logService: ConfigIndexerHelper.builders.nativeDeposit(holder.network, holder.address),
        stopOnError: true,
      })

      // withdraw - ERC20/ERC721 transfers from DAO (any token contract)
      const crawlerOutgoingTokenTransfers = new BlockchainLogCrawler({
        isTopicObject: true,
        network: holder.network,
        events: [
          {
            event: TokenTransfer.Transfer, // ERC20/ERC721 Transfer event where DAO is sender
            topic: [
              erc20TransferTopic, // Transfer event signature
              zeroPadValue(holder.address, 32), // from address (DAO as sender)
              null, // to address (any address can receive)
            ],
            config: [
              {
                abi: ERC20.abi,
                handler: DaoTransferHandler.withdrawErc20Transfer,
              },
              {
                abi: ERC721.abi,
                handler: DaoTransferHandler.withdrawErc721Transfer,
              },
            ],
          },
        ],
        fromBlock: holder.blockNumber,
        onError: async (error: any, log: any) => {
          logger.error('Error crawling transfer events', llo({ error, log }))
        },
        logService: ConfigIndexerHelper.builders.tokenWithdraw(holder.network, holder.address),
        stopOnError: true,
      })

      // Crawl events - all crawlers
      const crawlers: BlockchainLogCrawler[] = [crawlerIncomingTokenTransfers, crawlerOutgoingTokenTransfers]

      // On zkSync, the native token is also an ERC20
      if (holder.network !== NetworksEnum.zksyncMainnet) {
        crawlers.push(crawlerIncomingNativeDeposits)
        // A Safe has no Executed event, its native withdraws leave no log.
        if (daoDb) {
          crawlers.push(
            new BlockchainLogCrawler({
              network: holder.network,
              events: [
                {
                  event: IDaoTransferLogs.Executed,
                  topic: executedTopic,
                  config: [
                    {
                      abi: DAO.abi,
                      handler: DaoTransferHandler.withdrawNativeDeposits,
                    },
                  ],
                },
                {
                  event: IDaoTransferLogs.Executed,
                  topic: executedV2Topic,
                  config: [
                    {
                      abi: DaoV2.abi,
                      handler: DaoTransferHandler.withdrawNativeDeposits,
                    },
                  ],
                },
              ],
              address: [holder.address], // Listen only to DAO contract for Executed events
              fromBlock: holder.blockNumber,
              onError: async (error: any, log: any) => {
                logger.error('Error crawling Executed events', llo({ error, log }))
              },
              logService: ConfigIndexerHelper.builders.nativeWithdraw(holder.network, holder.address),
              stopOnError: true,
            }),
          )
        }
      }

      // Process crawlers in parallel for better performance
      await Promise.all(crawlers.map(async (crawler: BlockchainLogCrawler) => crawler.crawl()))

      // A crawler stopped by an error still returns - on a transient RPC failure too - so the Safe counts as
      // synced only when none did. Stamped with the start: the crawl reached at least the head as of then.
      if (!daoDb) {
        const stopped = crawlers.filter(crawler => crawler.crawlSetting.shutdown)
        if (stopped.length > 0) throw new SafeCrawlStoppedError(stopped)
        await Models.SafeAccount.markTransfersSynced(holder.network, holder.address, new Date(startTime))

        // The crawl only queued balance updates, which land later, or never when a read fails. Its assets count as
        // complete once every token its transfers name, and its native balance, is read and stored here.
        const { failed } = await DaoAssets.rescan({ address: holder.address, network: holder.network })
        if (failed.length > 0) throw new SafeAssetSyncError(failed)
        await Models.SafeAccount.markAssetsSynced(holder.network, holder.address, new Date(startTime))
      }

      const duration = Date.now() - startTime
      logger.verbose('End DaoTransactions', llo({ daoId: holder.id, daoAddress, duration: `${duration}ms` }))
    } catch (error) {
      if (error instanceof SafeCrawlStoppedError) {
        logger.warn('Safe transfer crawl stopped short', llo({ daoAddress, network, stopped: error.stopped }))
      } else if (error instanceof SafeAssetSyncError) {
        logger.warn('Safe balance rescan missed balances', llo({ daoAddress, network, failed: error.failed }))
      } else {
        logger.error('Error start DaoTransactions', llo({ daoAddress, error }))
      }
      // A registered Safe's first sync waits on this crawl and nothing else re-runs it until the Safe's next
      // transfer or execution, so its failures go back to the queue's bounded retry; the run resumes from its
      // saved progress. A DAO's job keeps swallowing them, as it always has.
      if (reset || resetExecutions || isSafe) throw error
    }
  },

  resetTransactions: async ({ daoAddress, network }: IQueueDaoTransactions) => {
    const tokenDeposit = ConfigIndexerHelper.builders.tokenDeposit(network, daoAddress)
    const nativeDeposit = ConfigIndexerHelper.builders.nativeDeposit(network, daoAddress)
    const tokenWithdraw = ConfigIndexerHelper.builders.tokenWithdraw(network, daoAddress)
    const nativeWithdraw = ConfigIndexerHelper.builders.nativeWithdraw(network, daoAddress)

    await DbTx.executeTxFn(async ({ session }) => {
      await Models.Transaction.deleteMany(
        {
          daoAddress,
          network,
          type: { $ne: ITransactionType.execution },
        },
        { session },
      )
      await Models.ConfigIndexer.deleteMany(
        {
          service: { $in: [tokenDeposit, nativeDeposit, tokenWithdraw, nativeWithdraw] },
        },
        { session },
      )

      await session.commitTransaction()
      await session.endSession()
    })
  },

  // DAO-scoped Executed crawler that records execution rows (same handler as the realtime configIndexer path).
  crawlExecutions: (daoDb: Dao): BlockchainLogCrawler => {
    return new BlockchainLogCrawler({
      network: daoDb.network,
      events: [
        {
          event: IDaoTransferLogs.Executed,
          topic: executedTopic,
          config: [
            {
              abi: DAO.abi,
              handler: DaoExecutionHandler.executedEvent,
            },
          ],
        },
        {
          event: IDaoTransferLogs.Executed,
          topic: executedV2Topic,
          config: [
            {
              abi: DaoV2.abi,
              handler: DaoExecutionHandler.executedEvent,
            },
          ],
        },
      ],
      address: [daoDb.address],
      fromBlock: daoDb?.blockNumber,
      onError: async (error: any, log: any) => {
        logger.error('Error crawling execution events', llo({ error, log }))
      },
      logService: ConfigIndexerHelper.builders.execution(daoDb.network, daoDb.address),
      stopOnError: true,
    })
  },

  resetExecutions: async ({ daoAddress, network }: IQueueDaoTransactions) => {
    const execution = ConfigIndexerHelper.builders.execution(network, daoAddress)

    await DbTx.executeTxFn(async ({ session }) => {
      await Models.Transaction.deleteMany(
        {
          daoAddress,
          network,
          type: ITransactionType.execution,
        },
        { session },
      )
      await Models.ConfigIndexer.deleteMany(
        {
          service: execution,
        },
        { session },
      )

      await session.commitTransaction()
      await session.endSession()
    })
  },
}
