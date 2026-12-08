import config from '@config'
import { Models } from '@dbModels'
import logger from '@logger'
import SafeRegistrationMetrics from '@modules/safe/registrationMetrics'
import { type HexAddress, NetworksEnum } from '@types'
import { expect } from 'chai'
import { Registry } from 'prom-client'
import * as sinon from 'sinon'

const NOW = Date.UTC(2030, 0, 1, 12, 30, 0)
const NETWORK = NetworksEnum.ethereumSepolia
const safe = (index: number) => `0x${index.toString(16).padStart(40, '0')}` as HexAddress

describe('Module: safe/registrationMetrics', () => {
  let sandbox: sinon.SinonSandbox
  let registry: Registry
  let warn: sinon.SinonStub

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    sandbox.stub(Date, 'now').returns(NOW)
    warn = sandbox.stub(logger, 'warn')
    sandbox.stub(config.SAFE_API, 'REGISTRATION_PUBLIC_PER_HOUR').value(50)
    sandbox.stub(config.SAFE_API, 'REGISTRATION_PER_CALLER_PER_HOUR').value(10)
    registry = new Registry()
    SafeRegistrationMetrics.register(registry)
  })

  afterEach(() => sandbox.restore())

  it('registers twice without throwing', () => {
    expect(() => SafeRegistrationMetrics.register(registry)).to.not.throw()
    expect(registry.getMetricsAsArray()).to.have.length(5)
  })

  it('starts the deferred counter at zero for both limits and counts by limit', async () => {
    expect(await registry.metrics()).to.include('safe_registration_deferred_total{limit="cap"} 0\n')
    expect(await registry.metrics()).to.include('safe_registration_deferred_total{limit="caller"} 0\n')

    SafeRegistrationMetrics.deferred.inc({ limit: 'caller' })
    SafeRegistrationMetrics.deferred.inc({ limit: 'caller' })

    expect(await registry.metrics()).to.include('safe_registration_deferred_total{limit="caller"} 2\n')
  })

  it('reports the slots of this hour taken, and the configured limits', async () => {
    await Models.SafeCache.consumeBudget(Models.SafeCache.registrationBudgetId(NOW), 50, NOW)
    await Models.SafeCache.consumeBudget(Models.SafeCache.registrationBudgetId(NOW), 50, NOW)
    // The previous hour does not count.
    await Models.SafeCache.consumeBudget(Models.SafeCache.registrationBudgetId(NOW - 3_600_000), 50, NOW)

    const snapshot = await registry.metrics()

    expect(snapshot).to.include('safe_registration_cap_used 2\n')
    expect(snapshot).to.include('safe_registration_cap_limit 50\n')
    expect(snapshot).to.include('safe_registration_caller_limit 10\n')
  })

  it('reports zero used before the first registration of the hour', async () => {
    expect(await registry.metrics()).to.include('safe_registration_cap_used 0\n')
  })

  describe('unsynced Safes', () => {
    const sample = (snapshot: string, source: string, missing: string) =>
      Number(
        snapshot.match(
          new RegExp(`^safe_registration_unsynced{source="${source}",missing="${missing}"} (\\d+)$`, 'm'),
        )?.[1],
      )

    it('counts tracked Safes missing each first-sync stamp, by source', async () => {
      const at = new Date(NOW)
      // Workspace: one with nothing yet, one whose transfers synced, one missing only its balances.
      await Models.SafeAccount.claim(NETWORK, safe(1), at)
      await Models.SafeAccount.claim(NETWORK, safe(2), at)
      await Models.SafeAccount.markTransfersSynced(NETWORK, safe(2), at)
      await Models.SafeAccount.claim(NETWORK, safe(6), at)
      await Models.SafeAccount.markTransfersSynced(NETWORK, safe(6), at)
      await Models.SafeAccount.markHistoryBackfilled(Models.SafeAccount.buildId(NETWORK, safe(6)), at)
      // Admin: fully synced, so not counted.
      await Models.SafeAccount.track(NETWORK, safe(3))
      await Models.SafeAccount.markTransfersSynced(NETWORK, safe(3), at)
      await Models.SafeAccount.markAssetsSynced(NETWORK, safe(3), at)
      await Models.SafeAccount.markHistoryBackfilled(Models.SafeAccount.buildId(NETWORK, safe(3)), at)
      // Tracked before `source` and the stamps existed.
      await Models.SafeAccount.ensure(NETWORK, safe(4))
      await Models.SafeAccount.updateOne({ id: Models.SafeAccount.buildId(NETWORK, safe(4)) }, { tracked: true })
      // Not tracked: never counted, stamps or not.
      await Models.SafeAccount.ensure(NETWORK, safe(5))

      const snapshot = await registry.metrics()

      expect(sample(snapshot, 'workspace', 'transfers')).to.equal(1)
      expect(sample(snapshot, 'workspace', 'assets')).to.equal(3)
      expect(sample(snapshot, 'workspace', 'history')).to.equal(2)
      expect(sample(snapshot, 'admin', 'transfers')).to.equal(0)
      expect(sample(snapshot, 'admin', 'assets')).to.equal(0)
      expect(sample(snapshot, 'admin', 'history')).to.equal(0)
      expect(sample(snapshot, 'unknown', 'transfers')).to.equal(1)
      expect(sample(snapshot, 'unknown', 'assets')).to.equal(1)
      expect(sample(snapshot, 'unknown', 'history')).to.equal(1)
    })

    it('reports every series at zero when every Safe is synced', async () => {
      const snapshot = await registry.metrics()

      expect(snapshot.match(/^safe_registration_unsynced{.*} 0$/gm)).to.have.length(9)
    })

    it('drops the unsynced samples and keeps the snapshot when the read fails', async () => {
      sandbox.stub(Models.SafeAccount, 'unsyncedCounts').rejects(new Error('database down'))

      const snapshot = await registry.metrics()

      expect(snapshot).not.to.match(/^safe_registration_unsynced{/m)
      expect(snapshot).to.include('safe_registration_cap_limit 50\n')
      expect(warn.calledWithMatch('Safe registration metrics: unsynced read failed')).to.be.true
    })
  })

  it('drops the used sample and keeps the snapshot when the read fails', async () => {
    sandbox.stub(Models.SafeCache, 'findOne').throws(new Error('database down'))

    const snapshot = await registry.metrics()

    expect(snapshot).not.to.match(/^safe_registration_cap_used /m)
    expect(snapshot).to.include('safe_registration_cap_limit 50\n')
    expect(warn.calledWithMatch('Safe registration metrics: cap read failed')).to.be.true
  })
})
