import { Models } from '@dbModels'
import { assertExposable } from '@errors'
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
}

export default SafeAdminController
