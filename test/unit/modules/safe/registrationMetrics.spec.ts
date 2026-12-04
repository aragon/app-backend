import config from '@config'
import { Models } from '@dbModels'
import logger from '@logger'
import SafeRegistrationMetrics from '@modules/safe/registrationMetrics'
import { expect } from 'chai'
import { Registry } from 'prom-client'
import * as sinon from 'sinon'

const NOW = Date.UTC(2030, 0, 1, 12, 30, 0)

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
    expect(registry.getMetricsAsArray()).to.have.length(4)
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

  it('drops the used sample and keeps the snapshot when the read fails', async () => {
    sandbox.stub(Models.SafeCache, 'findOne').throws(new Error('database down'))

    const snapshot = await registry.metrics()

    expect(snapshot).not.to.match(/^safe_registration_cap_used /m)
    expect(snapshot).to.include('safe_registration_cap_limit 50\n')
    expect(warn.calledWithMatch('Safe registration metrics: cap read failed')).to.be.true
  })
})
