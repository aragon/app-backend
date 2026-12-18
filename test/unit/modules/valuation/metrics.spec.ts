import config from '@config'
import { Models } from '@dbModels'
import logger from '@logger'
import ValuationMetrics from '@modules/valuation/metrics'
import { expect } from 'chai'
import { Registry } from 'prom-client'
import * as sinon from 'sinon'

const NOW = Date.UTC(2030, 0, 1, 12, 30, 0)

describe('Module: valuation/metrics', () => {
  let sandbox: sinon.SinonSandbox
  let registry: Registry

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    sandbox.stub(Date, 'now').returns(NOW)
    sandbox.stub(logger, 'warn')
    sandbox.stub(config.VALUATION, 'BUDGET_GLOBAL_PER_HOUR').value(500)
    sandbox.stub(config.VALUATION, 'BUDGET_PER_CALLER_PER_HOUR').value(60)
    registry = new Registry()
    ValuationMetrics.register(registry)
  })

  afterEach(() => sandbox.restore())

  it('registers twice without throwing', () => {
    expect(() => ValuationMetrics.register(registry)).to.not.throw()
    expect(registry.getMetricsAsArray()).to.have.length(5)
  })

  it('starts the refused counter at zero for every reason and counts by reason', async () => {
    for (const reason of ['caller', 'global', 'busy']) {
      expect(await registry.metrics()).to.include(`valuation_refused_total{reason="${reason}"} 0\n`)
    }

    ValuationMetrics.refused.inc({ reason: 'global' })
    ValuationMetrics.refused.inc({ reason: 'global' })
    ValuationMetrics.calls.inc()

    const snapshot = await registry.metrics()
    expect(snapshot).to.include('valuation_refused_total{reason="global"} 2\n')
    expect(snapshot).to.include('valuation_provider_calls_total 1\n')
  })

  it('reports the global units of this hour taken, and the configured limits', async () => {
    await Models.SafeCache.consumeBudget(Models.SafeCache.valuationBudgetId(NOW), 500, NOW)
    await Models.SafeCache.consumeBudget(Models.SafeCache.valuationBudgetId(NOW), 500, NOW)
    // The previous hour and a caller's own bucket do not count.
    await Models.SafeCache.consumeBudget(Models.SafeCache.valuationBudgetId(NOW - 3_600_000), 500, NOW)
    await Models.SafeCache.consumeBudget(Models.SafeCache.valuationCallerBudgetId('203.0.113.7', NOW), 60, NOW)

    const snapshot = await registry.metrics()

    expect(snapshot).to.include('valuation_budget_used 2\n')
    expect(snapshot).to.include('valuation_budget_limit 500\n')
    expect(snapshot).to.include('valuation_caller_limit 60\n')
  })

  it('reports zero used before the first call of the hour', async () => {
    expect(await registry.metrics()).to.include('valuation_budget_used 0\n')
  })

  it('drops the used sample rather than failing the snapshot when the budget read fails', async () => {
    sandbox.stub(Models.SafeCache, 'findOne').throws(new Error('mongo down'))

    const snapshot = await registry.metrics()

    expect(snapshot).not.to.match(/^valuation_budget_used \d/m)
    expect(snapshot).to.include('valuation_budget_limit 500\n')
  })
})
