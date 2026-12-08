import config from '@config'
import { Models } from '@dbModels'
import RabbitMQHelper from '@helpers/rabbitMQ'
import logger from '@logger'
import SafeRegistrationMetrics from '@modules/safe/registrationMetrics'
import SafeRegistrationModule from '@modules/safe/safeRegistration'
import {
  EnumQueueName,
  type HexAddress,
  IPluginInterfaceType,
  IPluginStatus,
  ISafeAccountSource,
  ISafeErrorCode,
  ISafeReadKind,
  ISafeRegistrationStatus,
  NetworksEnum,
} from '@types'
import { expect } from 'chai'
import * as sinon from 'sinon'

const NETWORK = NetworksEnum.ethereumSepolia
const SAFE = '0xd84C233A7D1578021d21E39785439bEdDB165F3D' as HexAddress
const OTHER_SAFE = '0x1111111111111111111111111111111111111111' as HexAddress
const DAO = '0x3333333333333333333333333333333333333333' as HexAddress
const NOW = new Date('2026-12-02T10:15:00Z').getTime()
const CALLER = '203.0.113.7'
const OTHER_CALLER = '198.51.100.9'

const ensure = (accounts: { network: NetworksEnum; address: HexAddress }[], caller = CALLER) =>
  SafeRegistrationModule.ensure(accounts, caller)

type Reply = Record<string, unknown> | ((params: any) => Record<string, unknown>)

describe('Module: SafeRegistration', () => {
  let sandbox: sinon.SinonSandbox
  let clock: sinon.SinonFakeTimers
  let send: sinon.SinonStub
  let reply: Reply
  let queueError: Error | null
  let cap: number
  let callerLimit: number

  const sent = (queue: EnumQueueName) => send.getCalls().filter(call => call.args[0] === queue)
  const capUsed = async () =>
    (await Models.SafeCache.findOne({ id: Models.SafeCache.registrationBudgetId(NOW) }).lean())?.count ?? 0
  const callerUsed = async (caller = CALLER) =>
    (await Models.SafeCache.findOne({ id: Models.SafeCache.registrationCallerBudgetId(caller, NOW) }).lean())?.count ??
    0
  const deferredLogs = () =>
    (logger.warn as sinon.SinonStub)
      .getCalls()
      .filter(call => call.args[0] === 'Workspace Safe registrations deferred for this hour')
      .map(call => {
        const { caller, byCap, byCallerLimit } = call.args[1]
        return { caller, byCap, byCallerLimit }
      })
  const deferredCount = async (limit: 'cap' | 'caller') =>
    (await SafeRegistrationMetrics.deferred.get()).values.find(value => value.labels.limit === limit)?.value ?? 0
  const row = (address: HexAddress = SAFE) =>
    Models.SafeAccount.findOne({ id: Models.SafeAccount.buildId(NETWORK, address) }).lean()
  /** Every sync stamp, as a complete first sync leaves them. */
  const markSyncedFor = async (address: HexAddress) => {
    await Models.SafeAccount.markTransfersSynced(NETWORK, address, new Date(NOW))
    await Models.SafeAccount.markAssetsSynced(NETWORK, address, new Date(NOW))
    await Models.SafeAccount.markHistoryBackfilled(Models.SafeAccount.buildId(NETWORK, address), new Date(NOW))
  }
  const markSynced = () => markSyncedFor(SAFE)

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    clock = sandbox.useFakeTimers({ now: NOW, toFake: ['Date'] })
    for (const level of ['info', 'verbose', 'debug', 'warn', 'error'] as const) sandbox.stub(logger, level)
    reply = { address: SAFE, owners: [SAFE], threshold: 1 }
    queueError = null
    cap = config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR
    callerLimit = config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR
    SafeRegistrationMetrics.deferred.reset()
    send = sandbox.stub(RabbitMQHelper, 'sendMessage').callsFake(async (queue, message: any) => {
      if (queue === EnumQueueName.safeRead) return typeof reply === 'function' ? reply(message.params) : reply
      if (queue === EnumQueueName.safeTrack && queueError) throw queueError
      return undefined
    })
  })

  afterEach(() => {
    config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = cap
    config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR = callerLimit
    clock.restore()
    sandbox.restore()
  })

  it('answers nothing for no accounts', async () => {
    expect(await ensure([])).to.deep.equal([])
    expect(send.notCalled).to.be.true
  })

  it('registers a new Safe and queues its first sync once', async () => {
    const [result] = await ensure([{ network: NETWORK, address: SAFE }])

    expect(result).to.deep.equal({ network: NETWORK, address: SAFE, status: ISafeRegistrationStatus.registered })
    expect(sent(EnumQueueName.safeRead)[0].args[1].params).to.include({
      network: NETWORK,
      address: SAFE,
      kind: ISafeReadKind.info,
    })
    expect(sent(EnumQueueName.safeTrack).map(call => call.args.slice(1))).to.deep.equal([
      [
        // Repair mode: it backfills only when no backfill completed, which for a new Safe is always.
        { id: `safe-track-${NETWORK}-${SAFE}-repair`, params: { network: NETWORK, address: SAFE, repair: true } },
        { throwOnError: true },
      ],
    ])
    expect(await row()).to.include({ tracked: true, blocked: false, source: ISafeAccountSource.workspace })
    expect((await row())?.lastSeenAt).to.deep.equal(new Date(NOW))
    expect(await capUsed()).to.equal(1)
    expect(await callerUsed()).to.equal(1)
  })

  it('answers a DAO, a tracked Safe and a removed Safe without a check, keeping the order', async () => {
    await Models.Dao.create({
      address: DAO,
      network: NETWORK,
      transactionHash: '0xdao',
      blockNumber: 1,
      creatorAddress: DAO,
    })
    await Models.SafeAccount.track(NETWORK, SAFE)
    await markSynced()
    await Models.SafeAccount.track(NETWORK, OTHER_SAFE)
    await Models.SafeAccount.untrack(NETWORK, OTHER_SAFE)

    const results = await ensure([
      { network: NETWORK, address: OTHER_SAFE },
      { network: NETWORK, address: DAO },
      { network: NETWORK, address: SAFE },
    ])

    expect(results.map(result => [result.address, result.status])).to.deep.equal([
      [OTHER_SAFE, ISafeRegistrationStatus.unsupported],
      [DAO, ISafeRegistrationStatus.dao],
      [SAFE, ISafeRegistrationStatus.tracked],
    ])
    expect(send.notCalled).to.be.true
    expect(await capUsed()).to.equal(0)
    expect((await row(SAFE))?.lastSeenAt).to.deep.equal(new Date(NOW))
    expect((await row(OTHER_SAFE))?.lastSeenAt).to.be.null
  })

  describe('a Safe a DAO uses', () => {
    beforeEach(async () => {
      await Models.Plugin.create({
        address: SAFE,
        daoAddress: DAO,
        network: NETWORK,
        transactionHash: '0xplugin',
        blockNumber: 1,
        interfaceType: IPluginInterfaceType.safe,
        status: IPluginStatus.installed,
        isSupported: true,
        isProcess: true,
        isBody: false,
      })
    })

    it('goes through the Safe check and the cap like any Safe, its completed backfill kept by repair mode', async () => {
      // Its DAO association already backfilled its history.
      await Models.SafeAccount.ensure(NETWORK, SAFE)
      await Models.SafeAccount.markHistoryBackfilled(Models.SafeAccount.buildId(NETWORK, SAFE), new Date(NOW))

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result).to.deep.equal({ network: NETWORK, address: SAFE, status: ISafeRegistrationStatus.registered })
      expect(sent(EnumQueueName.safeRead)).to.have.length(1)
      expect(await capUsed()).to.equal(1)
      expect(sent(EnumQueueName.safeTrack).map(call => call.args[1])).to.deep.equal([
        { id: `safe-track-${NETWORK}-${SAFE}-repair`, params: { network: NETWORK, address: SAFE, repair: true } },
      ])
    })

    it('is refused when the Safe check says it is not a Safe, whatever its DAO says', async () => {
      reply = { safeError: { code: ISafeErrorCode.notFound, error: 'not a Safe', status: 404 } }

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.unsupported)
      expect(await row()).to.be.null
      expect(await capUsed()).to.equal(0)
      expect(sent(EnumQueueName.safeTrack)).to.have.length(0)
    })

    it('is deferred past the cap, whatever its DAO says', async () => {
      config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 0

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.deferred)
      expect(await row()).to.be.null
    })
  })

  describe('repair of a tracked Safe whose first sync did not finish', () => {
    const repairs = () => sent(EnumQueueName.safeTrack).filter(call => call.args[1].params.repair)
    const later = (hours: number) => clock.tick(hours * 60 * 60 * 1000)

    it('queues the first sync again in repair mode, at most once a day, and still answers tracked', async () => {
      // An admin registration from before the sync stamp existed: never seen by a workspace.
      await Models.SafeAccount.track(NETWORK, SAFE)

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])
      await ensure([{ network: NETWORK, address: SAFE }])

      expect(result).to.deep.equal({ network: NETWORK, address: SAFE, status: ISafeRegistrationStatus.tracked })
      expect(repairs().map(call => call.args.slice(1))).to.deep.equal([
        [
          { id: `safe-track-${NETWORK}-${SAFE}-repair`, params: { network: NETWORK, address: SAFE, repair: true } },
          { throwOnError: true },
        ],
      ])
      expect(sent(EnumQueueName.safeRead)).to.have.length(0)
      // No backfill ever completed, so the repair will run one and takes a slot of the cap - but none of
      // the caller's limit: it re-queues a Safe registered before.
      expect(await capUsed()).to.equal(1)
      expect(await callerUsed()).to.equal(0)

      later(25)
      await ensure([{ network: NETWORK, address: SAFE }])
      expect(repairs()).to.have.length(2)
    })

    it('repairs only the transfers of a Safe whose backfill completed, without a slot of the cap', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.markHistoryBackfilled(Models.SafeAccount.buildId(NETWORK, SAFE), new Date(NOW))
      config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 0

      await ensure([{ network: NETWORK, address: SAFE }])

      expect(repairs()).to.have.length(1)
      expect(await capUsed()).to.equal(0)
    })

    it('repairs a Safe whose balances were never all stored, without a slot of the cap', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, new Date(NOW))
      await Models.SafeAccount.markHistoryBackfilled(Models.SafeAccount.buildId(NETWORK, SAFE), new Date(NOW))
      config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 0

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.tracked)
      expect(repairs()).to.have.length(1)
      expect(await capUsed()).to.equal(0)
    })

    it('repairs a Safe whose transfers synced but whose backfill never completed', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, new Date(NOW))

      await ensure([{ network: NETWORK, address: SAFE }])

      expect(repairs()).to.have.length(1)
      expect(await capUsed()).to.equal(1)
    })

    it('holds a repair that needs a backfill while the cap is reached, and runs it on a later open the same day', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 0

      await ensure([{ network: NETWORK, address: SAFE }])
      expect(repairs()).to.have.length(0)
      expect((await row())?.lastSeenAt).to.be.null

      config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 1
      later(1)
      await ensure([{ network: NETWORK, address: SAFE }])
      expect(repairs()).to.have.length(1)
    })

    it('gives a Safe it just registered a day to finish its first sync', async () => {
      // The registration itself is queued in repair mode, so count the sync jobs after it.
      await ensure([{ network: NETWORK, address: SAFE }])
      expect(sent(EnumQueueName.safeTrack)).to.have.length(1)

      later(2)
      await ensure([{ network: NETWORK, address: SAFE }])
      expect(sent(EnumQueueName.safeTrack)).to.have.length(1)

      later(23)
      await ensure([{ network: NETWORK, address: SAFE }])
      expect(sent(EnumQueueName.safeTrack)).to.have.length(2)
    })

    it('leaves a synced Safe alone', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await markSynced()

      await ensure([{ network: NETWORK, address: SAFE }])

      expect(send.notCalled).to.be.true
    })

    it('still answers when the repair cannot be queued', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      queueError = new Error('broker down')

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.tracked)
      expect((logger.warn as sinon.SinonStub).calledWithMatch('Unable to queue the repair of an unsynced Safe')).to.be
        .true
    })

    it('releases the claim and the slot when the repair cannot be queued, so the next open retries', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      queueError = new Error('broker down')

      await ensure([{ network: NETWORK, address: SAFE }])

      expect((await row())?.lastSeenAt).to.be.null
      expect(await capUsed()).to.equal(0)

      queueError = null
      later(1)
      await ensure([{ network: NETWORK, address: SAFE }])

      expect(repairs()).to.have.length(2)
      expect((await row())?.lastSeenAt?.getTime()).to.equal(Date.now())
    })

    it('puts back the stamp of a Safe seen before when the repair cannot be queued', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      const seenBefore = new Date(NOW - 2 * 24 * 60 * 60 * 1000)
      await Models.SafeAccount.updateOne(
        { id: Models.SafeAccount.buildId(NETWORK, SAFE) },
        { $set: { lastSeenAt: seenBefore } },
      )
      queueError = new Error('broker down')

      await ensure([{ network: NETWORK, address: SAFE }])

      expect((await row())?.lastSeenAt).to.deep.equal(seenBefore)
    })
  })

  it('answers a chain with no Safe service without a check', async () => {
    const [result] = await ensure([{ network: NetworksEnum.citreaMainnet, address: SAFE }])

    expect(result).to.deep.equal({
      network: NetworksEnum.citreaMainnet,
      address: SAFE,
      status: ISafeRegistrationStatus.unsupported,
      error: { code: ISafeErrorCode.unsupportedChain },
    })
    expect(send.notCalled).to.be.true
  })

  it('answers an address that is not a Safe as unsupported and stores nothing', async () => {
    reply = { safeError: { code: ISafeErrorCode.notFound, error: 'not a Safe', status: 404 } }

    const [result] = await ensure([{ network: NETWORK, address: SAFE }])

    expect(result).to.deep.equal({
      network: NETWORK,
      address: SAFE,
      status: ISafeRegistrationStatus.unsupported,
      error: { code: ISafeErrorCode.notFound },
    })
    expect(await row()).to.be.null
    expect(sent(EnumQueueName.safeTrack)).to.have.length(0)
    expect(await capUsed()).to.equal(0)
  })

  it('answers a rate-limited check as unavailable with its retry time', async () => {
    reply = { safeError: { code: ISafeErrorCode.rateLimited, error: 'slow down', status: 429, retryAfter: 30 } }

    const [result] = await ensure([{ network: NETWORK, address: SAFE }])

    expect(result).to.deep.equal({
      network: NETWORK,
      address: SAFE,
      status: ISafeRegistrationStatus.unavailable,
      error: { code: ISafeErrorCode.rateLimited },
      retryAfter: 30,
    })
    expect(await row()).to.be.null
  })

  it('answers an unexpected failure as unavailable and keeps the other accounts', async () => {
    reply = params => {
      if (params.address === OTHER_SAFE) throw new Error('boom')
      return { address: params.address, owners: [SAFE], threshold: 1 }
    }

    const results = await ensure([
      { network: NETWORK, address: OTHER_SAFE },
      { network: NETWORK, address: SAFE },
    ])

    expect(results.map(result => result.status)).to.deep.equal([
      ISafeRegistrationStatus.unavailable,
      ISafeRegistrationStatus.registered,
    ])
    expect(await row(OTHER_SAFE)).to.be.null
  })

  it('defers registrations past the hourly cap until the next hour', async () => {
    config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 1

    const results = await ensure([
      { network: NETWORK, address: SAFE },
      { network: NETWORK, address: OTHER_SAFE },
    ])

    const deferred = results.find(result => result.status === ISafeRegistrationStatus.deferred)
    expect(results.filter(result => result.status === ISafeRegistrationStatus.registered)).to.have.length(1)
    // 10:15 -> 11:00
    expect(deferred?.retryAfter).to.equal(45 * 60)
    expect((await row(deferred!.address as HexAddress))?.tracked ?? false).to.be.false
    expect(sent(EnumQueueName.safeTrack)).to.have.length(1)
  })

  it('registers nothing when the cap is zero, without a Safe check', async () => {
    config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 0

    const [result] = await ensure([{ network: NETWORK, address: SAFE }])

    expect(result.status).to.equal(ISafeRegistrationStatus.deferred)
    expect(await row()).to.be.null
    expect(sent(EnumQueueName.safeRead)).to.have.length(0)
  })

  it('defers every account once the hour is spent, without a Safe check, and still answers the others', async () => {
    config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 1
    await Models.SafeCache.consumeBudget(Models.SafeCache.registrationBudgetId(NOW), 1, NOW)
    await Models.SafeAccount.track(NETWORK, OTHER_SAFE)
    await markSyncedFor(OTHER_SAFE)

    const results = await ensure([
      { network: NETWORK, address: SAFE },
      { network: NETWORK, address: OTHER_SAFE },
    ])

    expect(results).to.deep.equal([
      { network: NETWORK, address: SAFE, status: ISafeRegistrationStatus.deferred, retryAfter: 45 * 60 },
      { network: NETWORK, address: OTHER_SAFE, status: ISafeRegistrationStatus.tracked },
    ])
    expect(sent(EnumQueueName.safeRead)).to.have.length(0)
    expect(await capUsed()).to.equal(1)
  })

  it('counts every deferred account and logs them once per request', async () => {
    config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 0

    const results = await ensure([
      { network: NETWORK, address: SAFE },
      { network: NETWORK, address: OTHER_SAFE },
      { network: NETWORK, address: DAO },
    ])

    expect(results.every(result => result.status === ISafeRegistrationStatus.deferred)).to.be.true
    expect(await deferredCount('cap')).to.equal(3)
    expect(deferredLogs()).to.deep.equal([{ caller: CALLER, byCap: 3, byCallerLimit: 0 }])
  })

  it('logs nothing about deferral when every account went through', async () => {
    await ensure([{ network: NETWORK, address: SAFE }])

    expect(deferredLogs()).to.deep.equal([])
    expect(await deferredCount('cap')).to.equal(0)
  })

  it('reads the cap once per request, and not at all when no account needs a check', async () => {
    const isCapSpent = sandbox.spy(SafeRegistrationModule, '_spentLimit')

    await ensure([
      { network: NETWORK, address: SAFE },
      { network: NETWORK, address: OTHER_SAFE },
    ])
    expect(isCapSpent.calledOnce).to.be.true

    isCapSpent.resetHistory()
    await ensure([{ network: NETWORK, address: SAFE }])
    expect(isCapSpent.notCalled).to.be.true
  })

  it('answers tracked and refunds the cap when another request registered the Safe first', async () => {
    // The other request lands between this one's check and its claim.
    const claim = sandbox.stub(Models.SafeAccount, 'claim').callsFake(async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      return false
    })

    const [result] = await ensure([{ network: NETWORK, address: SAFE }])

    expect(claim.calledOnce).to.be.true
    expect(result.status).to.equal(ISafeRegistrationStatus.tracked)
    expect(sent(EnumQueueName.safeTrack)).to.have.length(0)
    expect(await capUsed()).to.equal(0)
    expect(await callerUsed()).to.equal(0)
  })

  it('answers unsupported when an admin removed the Safe during the check', async () => {
    sandbox.stub(Models.SafeAccount, 'claim').callsFake(async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.untrack(NETWORK, SAFE)
      return false
    })

    const [result] = await ensure([{ network: NETWORK, address: SAFE }])

    expect(result.status).to.equal(ISafeRegistrationStatus.unsupported)
  })

  it('hands the Safe back and refunds the cap when its first sync cannot be queued', async () => {
    queueError = new Error('broker down')

    const [result] = await ensure([{ network: NETWORK, address: SAFE }])

    expect(result).to.deep.equal({
      network: NETWORK,
      address: SAFE,
      status: ISafeRegistrationStatus.unavailable,
      error: { code: ISafeErrorCode.connectionError },
    })
    expect(await row()).to.include({ tracked: false, blocked: false })
    expect(await capUsed()).to.equal(0)
    expect(await callerUsed()).to.equal(0)

    queueError = null
    const [retried] = await ensure([{ network: NETWORK, address: SAFE }])
    expect(retried.status).to.equal(ISafeRegistrationStatus.registered)
  })

  describe('undoing a registration that fails after its slots were taken', () => {
    it('refunds both slots when the claim itself fails', async () => {
      sandbox.stub(Models.SafeAccount, 'claim').rejects(new Error('database down'))

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.unavailable)
      expect(sent(EnumQueueName.safeTrack)).to.have.length(0)
      expect(await capUsed()).to.equal(0)
      expect(await callerUsed()).to.equal(0)
    })

    it('still refunds the global slot when the caller refund fails', async () => {
      queueError = new Error('broker down')
      const refundBudget = Models.SafeCache.refundBudget.bind(Models.SafeCache)
      const refund = sandbox.stub(Models.SafeCache, 'refundBudget').callsFake(async (...args: unknown[]) => {
        const id = args[0] as string
        if (id.includes('registration-caller')) throw new Error('database down')
        return await refundBudget(id)
      })

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.unavailable)
      expect(refund.callCount).to.equal(2)
      expect(await capUsed()).to.equal(0)
      expect(await callerUsed()).to.equal(1)
    })

    it('still refunds both slots when handing the Safe back fails', async () => {
      queueError = new Error('broker down')
      sandbox.stub(Models.SafeAccount, 'release').rejects(new Error('database down'))

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.unavailable)
      expect(await capUsed()).to.equal(0)
      expect(await callerUsed()).to.equal(0)
    })
  })

  describe('limit per caller', () => {
    it('stops checking Safes once a worker finds the limit spent mid-request', async () => {
      config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR = 1
      const accounts = Array.from({ length: 12 }, (_, index) => ({
        network: NETWORK,
        address: `0x${(index + 1).toString(16).padStart(40, '0')}` as HexAddress,
      }))
      reply = (params: { address: string }) => ({ address: params.address, owners: [SAFE], threshold: 1 })

      const results = await ensure(accounts)

      expect(results.filter(result => result.status === ISafeRegistrationStatus.registered)).to.have.length(1)
      expect(results.filter(result => result.status === ISafeRegistrationStatus.deferred)).to.have.length(11)
      // The first read found room, so the checks already in flight run (4 at a time); every account
      // started after a worker found the limit spent defers without one.
      expect(sent(EnumQueueName.safeRead).length).to.be.at.most(5)
      expect(deferredLogs()).to.deep.equal([{ caller: CALLER, byCap: 0, byCallerLimit: 11 }])
    })

    it('defers a caller past its limit without a Safe check, while another caller still registers', async () => {
      config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR = 1
      await ensure([{ network: NETWORK, address: SAFE }])
      const reads = sent(EnumQueueName.safeRead).length

      const [deferred] = await ensure([{ network: NETWORK, address: OTHER_SAFE }])
      expect(deferred).to.deep.equal({
        network: NETWORK,
        address: OTHER_SAFE,
        status: ISafeRegistrationStatus.deferred,
        retryAfter: 45 * 60,
      })
      expect(sent(EnumQueueName.safeRead)).to.have.length(reads)
      expect(deferredLogs()).to.deep.equal([{ caller: CALLER, byCap: 0, byCallerLimit: 1 }])
      expect(await deferredCount('caller')).to.equal(1)

      const [registered] = await ensure([{ network: NETWORK, address: OTHER_SAFE }], OTHER_CALLER)
      expect(registered.status).to.equal(ISafeRegistrationStatus.registered)
      expect(await callerUsed()).to.equal(1)
      expect(await callerUsed(OTHER_CALLER)).to.equal(1)
      expect(await capUsed()).to.equal(2)
    })

    it('defers what passes the limit within one request, leaving the global cap to others', async () => {
      config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR = 1

      const results = await ensure([
        { network: NETWORK, address: SAFE },
        { network: NETWORK, address: OTHER_SAFE },
      ])

      expect(results.map(result => result.status).sort()).to.deep.equal([
        ISafeRegistrationStatus.deferred,
        ISafeRegistrationStatus.registered,
      ])
      // Both cleared the read before either was charged, so the charge turns the second away.
      expect(deferredLogs()).to.deep.equal([{ caller: CALLER, byCap: 0, byCallerLimit: 1 }])
      expect(sent(EnumQueueName.safeTrack)).to.have.length(1)
      expect(await callerUsed()).to.equal(1)
      expect(await capUsed()).to.equal(1)
    })

    it('gives the caller its slot back when the global cap turns it away', async () => {
      config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR = 1

      const results = await ensure([
        { network: NETWORK, address: SAFE },
        { network: NETWORK, address: OTHER_SAFE },
      ])

      expect(results.filter(result => result.status === ISafeRegistrationStatus.deferred)).to.have.length(1)
      expect(await capUsed()).to.equal(1)
      expect(await callerUsed()).to.equal(1)
      expect(deferredLogs()).to.deep.equal([{ caller: CALLER, byCap: 1, byCallerLimit: 0 }])
      expect(await deferredCount('cap')).to.equal(1)
      expect(await deferredCount('caller')).to.equal(0)
    })

    it('gives the caller its slot back when taking the global slot fails', async () => {
      sandbox.stub(SafeRegistrationModule, '_takeSlot').rejects(new Error('database down'))

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.unavailable)
      expect(await callerUsed()).to.equal(0)
      expect(await row()).to.be.null
    })

    it('registers nothing for any caller when the limit is zero', async () => {
      config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR = 0

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.deferred)
      expect(sent(EnumQueueName.safeRead)).to.have.length(0)
      expect(await capUsed()).to.equal(0)
    })

    it('still repairs for a caller past its limit', async () => {
      config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR = 0
      await Models.SafeAccount.track(NETWORK, SAFE)

      const [result] = await ensure([{ network: NETWORK, address: SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.tracked)
      expect(sent(EnumQueueName.safeTrack).filter(call => call.args[1].params.repair)).to.have.length(1)
      expect(await capUsed()).to.equal(1)
    })

    it('starts a fresh limit each hour', async () => {
      config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR = 1
      await ensure([{ network: NETWORK, address: SAFE }])

      clock.tick(45 * 60 * 1000)
      const [result] = await ensure([{ network: NETWORK, address: OTHER_SAFE }])

      expect(result.status).to.equal(ISafeRegistrationStatus.registered)
    })
  })

  it('answers even when marking tracked Safes as seen fails', async () => {
    await Models.SafeAccount.track(NETWORK, SAFE)
    await markSynced()
    const touch = sandbox.stub(Models.SafeAccount, 'touch').rejects(new Error('database down'))

    const [result] = await ensure([{ network: NETWORK, address: SAFE }])

    expect(touch.calledOnce).to.be.true
    expect(result.status).to.equal(ISafeRegistrationStatus.tracked)
  })

  describe('register', () => {
    it('registers as admin, lifting a removal, and re-queues a tracked Safe', async () => {
      await ensure([{ network: NETWORK, address: SAFE }])
      await Models.SafeAccount.untrack(NETWORK, SAFE)

      await SafeRegistrationModule.register({ network: NETWORK, address: SAFE })
      await SafeRegistrationModule.register({ network: NETWORK, address: SAFE })

      expect(await row()).to.include({ tracked: true, blocked: false, source: ISafeAccountSource.admin })
      expect(sent(EnumQueueName.safeTrack)).to.have.length(3)
      expect(await capUsed()).to.equal(1)
    })

    it('throws for an address that is not a Safe before writing anything', async () => {
      reply = { safeError: { code: ISafeErrorCode.notFound, error: 'not a Safe', status: 404 } }

      await expect(SafeRegistrationModule.register({ network: NETWORK, address: SAFE })).to.be.rejected

      expect(await row()).to.be.null
    })
  })
})
