import config from '@config'
import Utils from '@helpers/utils'
import { PrometheusStore } from '@modules/prometheusStore'
import SafeRegistrationMetrics from '@modules/safe/registrationMetrics'
import ValuationMetrics from '@modules/valuation/metrics'
import App from '@services/aragon-api/app'
import { EnumConnection, EnumServiceName, type IService } from '@types'

const AragonAPIService: IService = {
  name: EnumServiceName.ARAGON_API,
  NEED_CONNECTIONS: [EnumConnection.MONGODB, EnumConnection.RABBITMQ],
  options: { mongoSync: config.MONGO_DB.SYNC_MODELS },

  async start() {
    const registry = PrometheusStore.getInstance(EnumServiceName.ARAGON_API).getRegistry()
    SafeRegistrationMetrics.register(registry)
    ValuationMetrics.register(registry)
    return await App()
  },

  stop: Utils.noop,
}

export default AragonAPIService
