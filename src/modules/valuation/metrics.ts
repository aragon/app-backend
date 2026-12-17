import config from '@config'
import { Models } from '@dbModels'
import logger from '@logger'
import { Counter, Gauge, type Registry } from 'prom-client'

const llo = logger.logMeta.bind(null, { service: 'valuation:metrics' })

/**
 * Why a valuation read was turned away before the provider: the caller's hourly budget, the global hourly budget,
 * or a full limiter.
 */
export type ValuationRefusal = 'caller' | 'global' | 'busy'

/**
 * Wallet valuation metrics, on the API service's registry, which the PrometheusStore -> admin-api `/metrics`
 * pipeline ships to Grafana.
 *
 * The counters live in process memory. The store keeps one snapshot per service name, so they read right only while
 * the API runs as a single instance; the gauges read Mongo and do not care.
 */
const ValuationMetrics = {
  /** One per call that reached the provider, each charged to the caller's and the global budget. */
  calls: new Counter({
    name: 'valuation_provider_calls_total',
    help: 'Wallet valuation calls that reached the provider',
    registers: [],
  }),
  /** One per address read turned away, stale value served or not. A provider refusal (DeBank 403) is not one. */
  refused: new Counter({
    name: 'valuation_refused_total',
    help: 'Wallet valuation reads refused before the provider, by the limit that was reached',
    labelNames: ['reason'],
    registers: [],
  }),

  register(registry: Registry) {
    for (const name of [
      'valuation_provider_calls_total',
      'valuation_refused_total',
      'valuation_budget_used',
      'valuation_budget_limit',
      'valuation_caller_limit',
    ])
      registry.removeSingleMetric(name)

    ValuationMetrics.calls.reset()
    ValuationMetrics.refused.reset()
    registry.registerMetric(ValuationMetrics.calls)
    registry.registerMetric(ValuationMetrics.refused)
    for (const reason of ['caller', 'global', 'busy'] satisfies ValuationRefusal[]) {
      ValuationMetrics.refused.inc({ reason }, 0)
    }

    new Gauge({
      name: 'valuation_budget_used',
      help: 'Units of the global wallet valuation budget taken this UTC hour',
      registers: [registry],
      // A collect must never throw: a rejected `registry.metrics()` drops the whole snapshot.
      async collect() {
        try {
          const id = Models.SafeCache.valuationBudgetId(Date.now())
          const bucket = await Models.SafeCache.findOne({ id }, { count: 1 }).lean()
          this.set(bucket?.count ?? 0)
        } catch (error) {
          // No sample rather than a stale or a zero one; `reset` would report zero for an unlabelled gauge.
          this.remove()
          logger.warn('Valuation metrics: budget read failed', llo({ error }))
        }
      },
    })

    new Gauge({
      name: 'valuation_budget_limit',
      help: 'Configured wallet valuation provider calls per UTC hour across every caller',
      registers: [registry],
      collect() {
        this.set(config.VALUATION.BUDGET_GLOBAL_PER_HOUR)
      },
    })

    new Gauge({
      name: 'valuation_caller_limit',
      help: 'Configured wallet valuation provider calls per UTC hour for one caller',
      registers: [registry],
      collect() {
        this.set(config.VALUATION.BUDGET_PER_CALLER_PER_HOUR)
      },
    })
  },
}

export default ValuationMetrics
