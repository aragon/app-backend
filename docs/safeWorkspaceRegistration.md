# Registering workspace Safes for tracking

A Safe the backend tracks gets what a DAO gets: its owners, its Safe transactions, its transfers and
its assets. Until a Safe is tracked, the workspace `assets` and `transactions` queries return nothing
for it. Workspaces live in the browser, so the backend cannot see a Safe being added to one; the app
asks for registration instead, every time a workspace is opened.

## Endpoint

`POST /v2/workspaces/track`, body `{ accounts: [{ network, address }] }` (up to 100, same schema as
`/v2/workspaces/query/*`). Duplicates and address casing are folded. `Cache-Control: no-store`.

```json
{ "data": [{ "network": "ethereum-mainnet", "address": "0x…", "status": "registered" }] }
```

One entry per distinct account, in request order:

| `status` | Meaning | What the app does |
| --- | --- | --- |
| `dao` | An indexed DAO. Needs no registration | Nothing |
| `tracked` | Registered before, by an admin or an earlier open. If its first sync never finished, the backend queues it again (see Repair) | Nothing |
| `registered` | Registered by this request; the first sync is queued | Refetch assets and transactions later |
| `deferred` | The hourly registration cap, or this caller's hourly limit, is reached. Carries `retryAfter` (seconds). Answered before the Safe check, so an address that is not a Safe gets it too while the cap is spent | Ask again on a later open |
| `unsupported` | Not a Safe, a chain with no Safe transaction service, or a Safe an admin removed. May carry `error.code` | Nothing; asking again changes nothing |
| `unavailable` | The Safe check or the job queue failed. May carry `error.code` and `retryAfter` | Ask again on the next open |

The call is idempotent and cheap once every Safe is synced (two indexed reads, and at most one write
per Safe a day), so the app calls it on each open, fire-and-forget, and never blocks a page on it.

## First sync and coverage

Registration is not instant. The first sync has two parts, and each sets its own stamp:

- the **transfer crawl** from the Safe's creation block - `transfersSyncedAt`, set when every crawler
  reaches the head without stopping on an error;
- the **history backfill** of up to `SAFE_API_BACKFILL_HISTORY_PAGES` pages of executed Safe
  transactions - `historyBackfilledAt`, set only when a full-depth read gets every page it asks for.
  Native withdraws are built from this history, so it decides whether the transaction list is whole.

`historyFetchedAt` is not used for this: every one-page poll moves it, so it cannot say a backfill ran.

| Resource | Complete (`available`) once | Before that |
| --- | --- | --- |
| `assets` | transfers are synced | `source: index`, `unverified` |
| `transactions` | transfers are synced **and** the backfill completed; then the pending queue's `available` / `partial` (+ `stale`) | `source: safe`, `unverified` - a DAO's Safe: the queue's status with `stale: true`, see below |
| `proposals` | never - a Safe has no indexed proposals | `unverified` |
| `todo` | always the pending queue's status - the to-do list holds pending rows only | |

`/v2/workspaces/query/accounts` reports `tracked: true` for a registered Safe, `transfersIndexed: true`
once its transfers are synced (its `assets` are complete), and `indexed: true` once both stamps are set
(its `transactions` are complete too).

## A DAO's Safe

A Safe some DAO uses as a stage body or as a process keeps the status it had: its `transactions`
coverage comes from its pending queue, registered or not, synced or not. Until both stamps are set
it also carries `stale: true` - the list is shown and may be behind - which queues no queue pull.
That lasts as long as the Safe is not registered: deferred past the cap, or for good once an admin
removed it. So `stale` is never a reason for the app to re-poll; it only says the list may be behind.
Once synced it reads exactly like a standalone registered Safe. Nothing a DAO reads changes either -
DAO assets, transactions and metrics are keyed by the DAO address, and its member count reads owners
that registration does not touch.

Registration only adds what such a Safe never had, its own transfers and assets, and whatever
history it lacks. It goes through exactly the same checks as any other Safe - the onchain Safe check
and a slot of the hourly cap. Being a DAO's Safe is decided from `Plugin` and `Setting` rows anyone
can create by installing a DAO, so it vouches for nothing. Past the cap it is `deferred`, and its
coverage stays the queue's status meanwhile.

Every workspace registration queues its first sync in repair mode, which skips the backfill only
when `historyBackfilledAt` records a completed one. A Safe whose DAO association completed a
backfill after this stamp shipped therefore only crawls its transfers, with no Safe API budget spent
again. A backfill from before the stamp is not recorded, so such a Safe backfills once more - see
Rollout. A DAO process Safe never got a backfill from its association, and a body Safe's may have
stopped early; both get one.

## Guards

- **Idempotent claim.** `SafeAccount.claim` flips `tracked` atomically; only the request that flips
  it queues the first sync, however many workspaces open at once.
- **Onchain check first.** Every Safe, a DAO's included, is read from chain through the gateway
  (cached, no Safe API budget) before anything is written.
- **Hourly cap.** `SAFE_REGISTRATION_PUBLIC_PER_HOUR` (default 200) slots per hour across every caller,
  one for each workspace registration, and one for each repair that will run a history backfill.
  Zero turns them off. Admin registration is not capped. The cap is read once per request before
  any Safe check, so once the hour is spent a request costs no gateway reads; a slot is still taken
  only after a Safe passes its check.
- **Limit per caller.** `SAFE_REGISTRATION_PER_CALLER_PER_HOUR` (default 50) new registrations per
  caller per hour, inside the cap, so one caller cannot spend the hour for everyone. A registration
  takes the caller's slot first, then the cap's, and gives both back on any failure; a caller past
  its limit never writes to the shared cap. Repairs take none of it: they only re-queue a Safe
  registered before. Zero registers nothing, like the cap; set it to the cap to lift it.
  The caller is the client IP the app's Vercel proxy forwards (`ClientIpHelper`):
  `x-vercel-forwarded-for`, then the left-most `x-forwarded-for` entry. An IPv6 address counts by its
  /64 network, since one subscriber usually holds a whole /64. Every request without a readable IP
  shares one `unknown` caller. Trusting these headers relies on the API being reachable only with
  the app's API key. `x-real-ip` and the socket address are not used: behind the proxy both name a
  Vercel function, not the user.
- **Admin removal sticks.** `DELETE /safes/:network/:address` sets `blocked`; only an admin add
  clears it.
- **No orphan registrations.** If the first sync cannot be queued, the claim is released and the
  cap slot refunded, so the next open tries again.

A backfill costs two Safe API budget units for most Safes, up to `SAFE_API_BACKFILL_HISTORY_PAGES + 1`.
The transfer crawl costs RPC only. Backfills draw from the page share of `SAFE_API_BUDGET_GLOBAL_PER_HOUR`
(`SAFE_API_BUDGET_PAGE_SHARE`, 80%), the same share the app's queue and history reads use. The defaults
(750 units, 600 of them for pages) fit a full hour of registrations at two units each and leave about
200 for those reads; raise the two together.

## Monitoring

On the API service's metrics (PrometheusStore -> admin-api `/metrics` -> Grafana):

| Metric | What it says |
| --- | --- |
| `safe_registration_deferred_total{limit}` | Accounts answered `deferred`, by `cap` or `caller`. One per account, not per request |
| `safe_registration_cap_used` | Slots of the global cap taken this UTC hour, repairs included. Read from Mongo |
| `safe_registration_cap_limit`, `safe_registration_caller_limit` | The configured limits |
| `safe_registration_unsynced{source, missing}` | Tracked Safes whose first sync has not finished, read from Mongo. `source`: `workspace`, `admin`, or `unknown` for Safes tracked before `source` existed. `missing`: `transfers` (crawl stopped, no creation block) or `history` (backfill incomplete: Safe API budget, 404); a Safe missing both counts in each |

Alert on `increase(safe_registration_deferred_total{limit="cap"}[1h]) > 0` (real users were turned
away), and for early warning on `safe_registration_cap_used / safe_registration_cap_limit > 0.8`. A
rising `limit="caller"` with no `cap` means one caller is asking too much, not that the cap is short.
The counter lives in process memory and the store keeps one snapshot per service, so it reads right
while the API runs as one instance; the gauges read Mongo.

`safe_registration_unsynced{source="workspace"}` normally stays near the number of Safes registered in
the last few minutes, as a first sync takes minutes. Steady growth means first syncs are getting
stuck, and `missing` says which part; the repair path retries each at most once a day, on its next
open. Watch the trend rather than a fixed threshold: the baseline moves with the registration rate.
`unknown` is the rollout backlog (see Rollout). It only shrinks as those Safes are opened, so it is
not an alert.

Logs, one line per request:

- `Workspace Safe registrations deferred for this hour` - `caller`, `byCap`, `byCallerLimit`. Names
  the caller behind a spent limit.
- `Workspace track request without a readable client IP` - which forwarding headers were present
  and the user agent. Should never appear behind the app's proxy: every such request shares the
  `unknown` caller's limit, so alert on any.

## Repair

A first sync can also fail after it was queued, and nothing else retries it: the transfer job logs
and swallows its errors, a crawler can stop partway, the creation block may not be found, a backfill
can stop past its first page when the budget runs out, and the `safe.track` job is dropped after its
last retry. Each leaves a tracked Safe without one of its two stamps.

A transfer crawl that stops short - a crawler stopped on a range it could not read or on a block range it could not
resolve (the chain head lookup failed), or the job failed - fails the `daoTransactions` job of a registered Safe,
so the queue's bounded retry runs it again, resuming from its saved progress (6 attempts within about a minute, the
same retry `safe.track` and `safe.refresh` use). A DAO's job keeps swallowing its failures. Every stop is logged.
The repair below is the fallback once the retries are spent, and the only recovery for the other failures.

So when an open finds a tracked Safe missing either stamp, the backend queues `safe.track` again with
`repair: true`. Repair mode:

- seeds the owners if they are missing,
- rebuilds native withdraws from the stored executions,
- queues the history backfill **only if no backfill completed** - and then takes a slot of the cap
  first; with none left the repair waits for a later open, its day not spent,
- re-runs the transfer crawl, which resumes from its stored progress.

The answer to the app is still `tracked`. A repair is claimed atomically by moving `lastSeenAt`, so
it runs at most once a day per Safe and once across concurrent opens. A Safe a workspace just
registered has `lastSeenAt` set to that moment, so its first sync gets a day before any repair. If
the repair job cannot be queued, the claim is released - `lastSeenAt` goes back to what it was, unless another
write moved it since - and its cap slot refunded, so the next open tries again.

This also covers Safes registered before the stamps existed: they have no `lastSeenAt`, so the first
open of a workspace holding one repairs it.

## Rollout

`transfersSyncedAt` and `historyBackfilledAt` are new, so every existing row has neither - including
Safes whose backfill finished before this shipped. Nothing sets them from old data on purpose: the
only old signal, `historyFetchedAt`, cannot tell a completed backfill from a poll, and trusting it
would mark some incomplete histories complete for good.

So each existing tracked Safe and each DAO's Safe re-syncs once, the first time a workspace holding
it is opened:

- the transfer crawl resumes from its stored progress, so it is short;
- the backfill runs again, about two Safe API budget units for most Safes, and takes a slot of the
  hourly cap. Every write it makes is keyed, so a second backfill duplicates nothing;
- an admin-added Safe shows `transactions` as `unverified` until both parts complete, usually within
  minutes of that first open. A DAO's Safe shows the queue's status with `stale: true` meanwhile.

With few tracked Safes this costs a handful of budget units in total. If their number grows by much
before release, gate backfills on the global Safe budget's remaining headroom so a burst of
re-syncs cannot crowd out users' Safe reads.

## Troubleshooting a Safe that stays `indexed: false`

`tracked: true` with `indexed: false` means the Safe is registered and at least one part of its first sync is
missing. Ask the admin API where it stands:

```
GET <admin-api>/safes/:network/:address
```

It answers from the store alone: `daoSafe`, `synced`, the `SafeAccount` fields (`tracked`, `source`, `blocked`,
`blockNumber`, `lastSeenAt`, both stamps, `historyFetchedAt`, `queueFetchedAt`), and each transfer crawler's
`lastSync`. Read it as follows:

| What it shows | What is wrong | Where to look |
| --- | --- | --- |
| `historyBackfilledAt: null` | The history backfill never completed: no Safe API key on the worker, the Safe unknown to the Safe transaction service (404), or the budget ran out mid-backfill | `aragon-dao` logs for `safe.refresh` jobs (`Message dropped after the last attempt`) and Safe API errors |
| `transfersSyncedAt: null`, a crawler's `lastSync` behind the head | A transfer crawler stopped on a range it could not read. The queue retries the job for about a minute | `Crawler stopped on a range it could not read…`, `Safe transfer crawl stopped short`, then the queue's `Message handler failed; retry scheduled` / `Message dropped after the last attempt` |
| `transfersSyncedAt: null`, `blockNumber: null` | The Safe's creation block could not be found, so nothing was crawled | `No creation block for the Safe, transfer crawl skipped` |
| `transfersSyncedAt: null`, no crawler record at all | The transfer job never ran: no `aragon-dao` worker consumes the queue | Worker process and RabbitMQ connection |
| Both stamps set but `/query/accounts` still `indexed: false` | The app's lookup is cached (5 minutes), or the Safe is no longer `tracked` | Reload, or check `tracked` and `blocked` |

Logz.io searches: the crawler's name finds every line of one crawler, e.g.
`"tokenDeposit-ethereum-sepolia-0x…"`; `meta.service:"service:aragon-dao:DaoTransactions" AND level:(error OR warn)`
finds the transfer job's failures and retries. The worker logs to its console too, which is all there is locally
without a `LOGZIO_KEY`.

Once the cause is gone:

- **Transfers only** - `POST <admin-api>/queue/dao-transactions/:address/:network` crawls them again, resuming from
  the saved progress. No Safe API budget.
- **The whole first sync** - `POST <admin-api>/safes/:network/:address` re-registers the Safe and queues it in full,
  history backfill included.
- **Or wait** - the next workspace open repairs it, at most once a day per Safe (counted from `lastSeenAt`; setting
  it to `null` makes the next open repair it).

## Stored per Safe (`SafeAccount`)

| Field | Meaning |
| --- | --- |
| `tracked` | Registered, by an admin or a workspace |
| `source` | `admin` or `workspace`; null on rows registered before it was recorded (admin) |
| `blocked` | An admin removed it; a workspace cannot register it again |
| `lastSeenAt` | When a workspace last asked for it, moved at most once a day |
| `transfersSyncedAt` | When a transfer crawl last reached the head with no crawler stopped by an error |
| `historyBackfilledAt` | When a full-depth history backfill last read every page it asked for |

`source` and `lastSeenAt` are there for a later clean-up of workspace registrations nobody opens;
nothing removes them yet.
