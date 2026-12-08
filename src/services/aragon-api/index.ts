import config from '@config'
import Utils from '@helpers/utils'
import { PrometheusStore } from '@modules/prometheusStore'
import SafeRegistrationMetrics from '@modules/safe/registrationMetrics'
import App from '@services/aragon-api/app'
import { EnumConnection, EnumServiceName, type IService } from '@types'

const AragonAPIService: IService = {
  name: EnumServiceName.ARAGON_API,
  NEED_CONNECTIONS: [EnumConnection.MONGODB, EnumConnection.RABBITMQ],
  options: { mongoSync: config.MONGO_DB.SYNC_MODELS },

  async start() {
    SafeRegistrationMetrics.register(PrometheusStore.getInstance(EnumServiceName.ARAGON_API).getRegistry())
    return await App()
  },

  stop: Utils.noop,
}

export default AragonAPIService
