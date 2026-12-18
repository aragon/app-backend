import config from '@config'
import { DaoExecutionHandler } from '@handlers/daoExecutionHandler'
import EventReplayHelper from '@helpers/eventReplay'
import RabbitMQHelper from '@helpers/rabbitMQ'
import logger from '@logger'
import { PrometheusStore } from '@modules/prometheusStore'
import SafeServiceModule from '@modules/safe/safeService'
import SafeTrackingModule from '@modules/safe/safeTracking'
import SafeTransactionsModule from '@modules/safe/safeTransactions'
import TenderlyMetrics from '@modules/tenderly/metrics'
import { AllMetrics } from '@services/aragon-dao/allMetrics'
import { CrossChainGasDao } from '@services/aragon-dao/crossChainGas'
import { DaoAssets } from '@services/aragon-dao/daoAssets'
import { DaoMetrics } from '@services/aragon-dao/daoMetrics'
import { DaoTransactions } from '@services/aragon-dao/daoTransactions'
import { IndexerBlockGapDao } from '@services/aragon-dao/indexerBlockGap'
import { ProposalMetrics } from '@services/aragon-dao/proposalMetrics'
import SimulationDao from '@services/aragon-dao/simulation'
import { SppRuleConditionDao } from '@services/aragon-dao/sppRuleCondition'
import ActionDecoder from '@services/aragon-gateway/actionDecoder'
import {
  EnumConnection,
  EnumQueueName,
  EnumServiceName,
  type IProposalInfo,
  type IQueueAllMetrics,
  type IQueueCrossChainGasLimit,
  type IQueueDao,
  type IQueueDaoTransactions,
  type IQueueEventReplay,
  type IQueueExecutionActions,
  type IQueueIndexerBlockGap,
  type IQueueProposalMetrics,
  type IQueueSafeAssets,
  type IQueueSafeSync,
  type IQueueSafeTrack,
  type IQueueSimulation,
  type IQueueSppRuleCondition,
  type IService,
} from '@types'

const llo = logger.logMeta.bind(null, { service: 'service:DaoService' })

const AragonDaoService: IService = {
  name: EnumServiceName.ARAGON_DAO,
  NEED_CONNECTIONS: [EnumConnection.MONGODB, EnumConnection.BLOCKCHAIN, EnumConnection.RABBITMQ],
  options: { mongoSync: config.MONGO_DB.SYNC_MODELS },

  start: async function () {
    TenderlyMetrics.register(PrometheusStore.getInstance(EnumServiceName.ARAGON_DAO).getRegistry())
    await RabbitMQHelper.process(EnumQueueName.allMetrics, async job => {
      const { network } = job.params as IQueueAllMetrics
      await AllMetrics.start({ network })
    })

    await RabbitMQHelper.process(
      EnumQueueName.daoTransactions,
      async job => {
        const { daoAddress, network, reset, resetExecutions } = job.params as IQueueDaoTransactions

        await DaoTransactions.start({ daoAddress, network, reset, resetExecutions })
      },
      {
        // Retries after 2 s doubling up to 256 s, about 8.5 min in all: quick for a transient RPC failure, and long
        // enough for an explorer to index a Safe registered seconds after its deployment (measured at ~85 s on
        // Sepolia), whose crawl cannot start before its creation block is known.
        retry: {
          maxAttempts: 9,
          baseDelayMs: 2000,
          maxDelayMs: 300000,
        },
      },
    )

    await RabbitMQHelper.process(
      EnumQueueName.safeTrack,
      async (job: { params: IQueueSafeTrack }) => {
        await SafeTrackingModule.start(job.params)
      },
      {
        retry: {
          maxAttempts: 6,
          baseDelayMs: 2000,
          maxDelayMs: 60000,
        },
      },
    )

    await RabbitMQHelper.process(EnumQueueName.daoAssets, async job => {
      const { address, network, tokenAddress, native } = job.params as IQueueDao

      if (native) {
        await DaoAssets.syncNative({ daoAddress: address, network })
      } else if (tokenAddress) {
        await DaoAssets.syncToken({ daoAddress: address, tokenAddress, network })
      } else {
        await DaoAssets.start({ daoAddress: address, network })
      }
    })

    await RabbitMQHelper.process(EnumQueueName.daoMetrics, async job => {
      const { address, network } = job.params as IQueueDao

      await DaoMetrics.start({ daoAddress: address, network })
    })

    await RabbitMQHelper.process(EnumQueueName.proposalMultisigMetrics, async job => {
      const { proposalIndex, pluginAddress, network } = job.params as IQueueProposalMetrics

      await ProposalMetrics.proposalMultisigMetrics({ proposalIndex, pluginAddress, network })
    })

    await RabbitMQHelper.process(EnumQueueName.proposalTokenVotingMetrics, async job => {
      const { proposalIndex, pluginAddress, network } = job.params as IQueueProposalMetrics
      await ProposalMetrics.proposalTokenVotingMetrics({ proposalIndex, pluginAddress, network })
    })

    await RabbitMQHelper.process(EnumQueueName.proposalActions, async (job: any) => {
      const { id } = job.params as IProposalInfo
      return await ActionDecoder.proposalActionDecoder(id)
    })

    await RabbitMQHelper.process(EnumQueueName.executionActions, async (job: any) => {
      const { id } = job.params as IQueueExecutionActions
      await DaoExecutionHandler.decodeExecutionTransaction(id)
    })

    await RabbitMQHelper.process(
      EnumQueueName.safeTransactionActions,
      async (job: { params: { id: string } }) => {
        await SafeTransactionsModule.decode(job.params.id)
      },
      {
        retry: {
          maxAttempts: 6,
          baseDelayMs: 2000,
          maxDelayMs: 60000,
        },
      },
    )

    await RabbitMQHelper.process(
      EnumQueueName.safeRefresh,
      async (job: { params: IQueueSafeSync }) => {
        await SafeServiceModule.syncStore(job.params.network, job.params.address, job.params.historyPages)
      },
      {
        retry: {
          maxAttempts: 6,
          baseDelayMs: 2000,
          maxDelayMs: 60000,
        },
      },
    )

    // A registered Safe's balance rescan after its transfer crawl. Retried alone, so a missed balance never
    // repeats the crawl. Its own queue: `daoAssets` jobs are not retried.
    await RabbitMQHelper.process(
      EnumQueueName.safeAssets,
      async (job: { params: IQueueSafeAssets }) => {
        await DaoAssets.syncSafe(job.params)
      },
      {
        retry: {
          maxAttempts: 6,
          baseDelayMs: 2000,
          maxDelayMs: 60000,
        },
      },
    )

    await RabbitMQHelper.process(EnumQueueName.eventReplay, async (job: any) => {
      const { txHash, network } = job.params as IQueueEventReplay
      await EventReplayHelper.handleEventsFromTxHash(txHash, network)
    })

    await RabbitMQHelper.process(
      EnumQueueName.crossChainGasLimit,
      async (job: { params: IQueueCrossChainGasLimit }) => {
        return await CrossChainGasDao.estimateGasLimit(job.params)
      },
    )

    await RabbitMQHelper.process(EnumQueueName.sppRuleCondition, async (job: { params: IQueueSppRuleCondition }) => {
      return await SppRuleConditionDao.resolve(job.params)
    })

    await RabbitMQHelper.process(EnumQueueName.simulationRun, async (job: { params: IQueueSimulation }) => {
      return await SimulationDao.run(job.params)
    })

    await RabbitMQHelper.process(EnumQueueName.indexerBlockGap, async (job: { params: IQueueIndexerBlockGap }) => {
      return await IndexerBlockGapDao.read(job.params)
    })

    logger.info('AragonDaoService service started', llo({}))
  },

  async stop() {
    logger.info('AragonDaoService service stopped', llo({}))
  },
}

export default AragonDaoService
