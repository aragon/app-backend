import config from '@config'
import { Models } from '@dbModels'
import logger from '@logger'
import { ISafeAccountSource } from '@types'
import { Counter, Gauge, type Registry } from 'prom-client'

const llo = logger.logMeta.bind(null, { service: 'safe:registrationMetrics' })

/** Which limit turned a workspace registration away: the global hourly cap, or the caller's own hourly limit. */
export type SpentLimit = 'cap' | 'caller'

/**
 * Workspace Safe registration metrics, on the API service's registry, which the PrometheusStore ->
 * admin-api `/metrics` pipeline ships to Grafana.
 *
 * The deferred counter lives in process memory. The store keeps one snapshot per service name, so it
 * reads right only while the API runs as a single instance; the gauges read Mongo and do not care.
 */
const SafeRegistrationMetrics = {
  /** One per account answered `deferred`, not per request: each is a registration that did not happen. */
  deferred: new Counter({
    name: 'safe_registration_deferred_total',
    help: 'Workspace Safe registrations deferred to a later hour, by the limit that was reached',
    labelNames: ['limit'],
    registers: [],
  }),

  register(registry: Registry) {
    for (const name of [
      'safe_registration_deferred_total',
      'safe_registration_cap_used',
      'safe_registration_cap_limit',
      'safe_registration_caller_limit',
      'safe_registration_unsynced',
    ])
      registry.removeSingleMetric(name)

    SafeRegistrationMetrics.deferred.reset()
    registry.registerMetric(SafeRegistrationMetrics.deferred)
    for (const limit of ['cap', 'caller'] satisfies SpentLimit[]) SafeRegistrationMetrics.deferred.inc({ limit }, 0)

    new Gauge({
      name: 'safe_registration_cap_used',
      help: 'Slots of the global workspace Safe registration cap taken this UTC hour, repairs included',
      registers: [registry],
      // A collect must never throw: a rejected `registry.metrics()` drops the whole snapshot.
      async collect() {
        try {
          const id = Models.SafeCache.registrationBudgetId(Date.now())
          const bucket = await Models.SafeCache.findOne({ id }, { count: 1 }).lean()
          this.set(bucket?.count ?? 0)
        } catch (error) {
          // No sample rather than a stale or a zero one; `reset` would report zero for an unlabelled gauge.
          this.remove()
          logger.warn('Safe registration metrics: cap read failed', llo({ error }))
        }
      },
    })

    new Gauge({
      name: 'safe_registration_cap_limit',
      help: 'Configured workspace Safe registrations per UTC hour across every caller',
      registers: [registry],
      collect() {
        this.set(config.SAFE_API.REGISTRATION_PUBLIC_PER_HOUR)
      },
    })

    new Gauge({
      name: 'safe_registration_caller_limit',
      help: 'Configured new workspace Safe registrations per UTC hour for one caller',
      registers: [registry],
      collect() {
        this.set(config.SAFE_API.REGISTRATION_PER_CALLER_PER_HOUR)
      },
    })

    new Gauge({
      name: 'safe_registration_unsynced',
      help: 'Tracked Safes whose first sync has not finished, by registration source and the part still missing',
      labelNames: ['source', 'missing'],
      registers: [registry],
      async collect() {
        // Every series is set, zero included, so a stuck count has a baseline to rise from.
        this.reset()
        try {
          const rows = await Models.SafeAccount.unsyncedCounts()
          for (const source of [...Object.values(ISafeAccountSource), 'unknown']) {
            const row = rows.find(candidate => (candidate.source ?? 'unknown') === source)
            this.set({ source, missing: 'transfers' }, row?.transfers ?? 0)
            this.set({ source, missing: 'assets' }, row?.assets ?? 0)
            this.set({ source, missing: 'history' }, row?.history ?? 0)
          }
        } catch (error) {
          // A labelled gauge left reset has no samples, rather than stale or zero ones.
          logger.warn('Safe registration metrics: unsynced read failed', llo({ error }))
        }
      },
    })
  },
}

export default SafeRegistrationMetrics
