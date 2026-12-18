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

Registration is not instant. The first sync has three parts, and each sets its own stamp:

- the **transfer crawl** from the Safe's creation block - `transfersSyncedAt`, set when every crawler
  reaches the head without stopping on an error;
- the **balance rescan** right after it, in a `safe.assets` job the crawl queues once it reaches the
  head - `assetsSyncedAt`, set only when the balance of every ERC-20 token in the Safe's transfers (and every token it has an asset row
  for), plus its native balance, is read and stored with no read failing. The crawl itself only queues
  balance updates on `daoAssets`, which a separate worker stores later, and a failed read there is
  logged and dropped; so the crawl reaching the head says nothing about the balances. A token counts as
  stored only when its balance write committed, or when it is confirmed out of the balances (marked
  spam, or non-fungible) and its row removed. Anything short of that holds the stamp back and keeps the
  stored row as it was: a token lookup or a name/symbol read that failed (not a spam verdict), an empty
  `balanceOf` revert on a token not marked spam (an overloaded RPC answers `0x` too), an aborted commit,
  or a Safe untracked mid-rescan. The stamp is only written on a Safe still tracked, and carries the
  rescan job's start: every balance it stored was read after then;
- the **history backfill** of up to `SAFE_API_BACKFILL_HISTORY_PAGES` pages of executed Safe
  transactions - `historyBackfilledAt`, set only when a full-depth read gets every page it asks for.
  Native withdraws are built from this history, so it decides whether the transaction list is whole.
  A Safe with more history than the backfill reads (`SAFE_API_BACKFILL_HISTORY_PAGES` ×
  `SAFE_API_BACKFILL_PAGE_SIZE` executions) still gets the stamp - running it again cannot read deeper -
  with `historyTruncated: true`: its older executions, and the native withdraws built from them, are not
  stored. A backfill that reaches the end clears it, and once one has, a later backfill cut off by the cap
  does not set it again: execution events store every execution after that one, so the pages it reads
  overlap history already verified.

`historyFetchedAt` is not used for this: every one-page poll moves it, so it cannot say a backfill ran.

Every `daoTransactions` job of a registered Safe whose crawl reaches the head queues a rescan, not only the
first, so a job run later (a repair, a Safe execution, an admin re-crawl) also brings back balances a realtime
update missed. The rescan is its own job so that a missed balance retries the rescan alone: retried inside the
transfer job, it would crawl again, and after an admin reset delete and rebuild the whole transfer history each
time.
`assetsSyncedAt` only moves forward: a later rescan that misses a balance fails its job for a retry but
does not take a Safe's assets back to `unverified`.

| Resource | Complete (`available`) once | Before that |
| --- | --- | --- |
| `assets` | the balance rescan stored every balance (`assetsSyncedAt`) | `source: index`, `unverified` |
| `transactions` | transfers are synced **and** the backfill completed; then the pending queue's `available` / `partial` (+ `stale`), always `partial` when the backfill was cut off (`historyTruncated`) | `source: safe`, `unverified` - a DAO's Safe: the queue's status with `stale: true`, see below |
| `proposals` | never - a Safe has no indexed proposals | `unverified` |
| `todo` | always the pending queue's status - the to-do list holds pending rows only | |

`/v2/workspaces/query/accounts` reports `tracked: true` for a registered Safe, `assetsIndexed: true` once
its balances are stored (its `assets` are complete), and `indexed: true` once its transfers are synced and
its backfill completed (its `transactions` are complete). `assetsIndexed` does not wait for the backfill,
which runs separately and can fail for good (no Safe API key, a Safe the transaction service does not
know, budget spent), so the app shows asset totals on `assetsIndexed` and keeps the transaction list on
`indexed`. `indexed` does not wait for the balances either: a balance read that keeps failing holds back
the assets only. There is no flag for the transfer crawl alone, as it says nothing about the balances.

## A DAO's Safe

A Safe some DAO uses as a stage body or as a process keeps the status it had: its `transactions`
coverage comes from its pending queue, registered or not, synced or not. Until the transfer and backfill stamps are set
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
The transfer crawl and the balance rescan cost RPC only - the rescan one `balanceOf` per token the Safe
has touched (none for a token already marked spam) and one native balance read. Backfills draw from the page share of `SAFE_API_BUDGET_GLOBAL_PER_HOUR`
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
| `safe_registration_unsynced{source, missing}` | Tracked Safes whose first sync has not finished, read from Mongo. `source`: `workspace`, `admin`, or `unknown` for Safes tracked before `source` existed. `missing`: `transfers` (crawl stopped, no creation block), `assets` (a balance read failed in the rescan, or the crawl never got that far) or `history` (backfill incomplete: Safe API budget, 404); a Safe missing several counts in each |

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
can stop past its first page when the budget runs out, a balance read can fail, and the `safe.track` job is
dropped after its last retry. Each leaves a tracked Safe without one of its three stamps.

A transfer crawl that stops short - a crawler stopped on a range it could not read, on a block range it could not
resolve (the chain head lookup failed), or on an ERC-20 transfer it could not save (its token lookup or its write
failed; a token marked spam is skipped on purpose), or the job failed - fails the `daoTransactions` job of a registered Safe,
so the queue's bounded retry runs it again, resuming from its saved progress (9 attempts, retried after 2 s
doubling up to 256 s, about 8.5 minutes in all). A Safe whose creation block no explorer knows yet fails the job
the same way, before any crawler runs: an explorer indexes a contract a factory deployed a minute or more after its
block (~85 s on Sepolia), while a workspace registers a new Safe seconds after it, so the first run usually finds no
block and a retry finds it. A `safe.assets` rescan that could not store every balance fails the same way and has the
retry `safe.track` and `safe.refresh` use (6 attempts within about a minute), which reads the balances again and
nothing else. A rescan the crawl could not
queue is logged and left to the repair: failing the transfer job for it would crawl again. A DAO's job keeps
swallowing its failures. Every stop and every missed balance is logged. The repair below is the fallback once the retries are spent,
and the only recovery for the other failures.

So when an open finds a tracked Safe missing any of the three stamps, the backend queues `safe.track` again with
`repair: true`. Repair mode:

- seeds the owners if they are missing,
- rebuilds native withdraws from the stored executions,
- queues the history backfill **only if no backfill completed** - and then takes a slot of the cap
  first; with none left the repair waits for a later open, its day not spent. A Safe missing only its
  balances takes no slot,
- re-runs the transfer crawl, which resumes from its stored progress and queues the balance rescan.

The answer to the app is still `tracked`. A repair is claimed atomically by moving `lastSeenAt`, so
it runs at most once a day per Safe and once across concurrent opens. A Safe a workspace just
registered has `lastSeenAt` set to that moment, so its first sync gets a day before any repair. If
the repair job cannot be queued, the claim is released - `lastSeenAt` goes back to what it was, unless another
write moved it since - and its cap slot refunded, so the next open tries again.

This also covers Safes registered before the stamps existed: they have no `lastSeenAt`, so the first
open of a workspace holding one repairs it.

## Rollout

`transfersSyncedAt`, `assetsSyncedAt` and `historyBackfilledAt` are new, so every existing row has none
of them - including Safes whose backfill finished before this shipped. Nothing sets them from old data
on purpose: the only old signal, `historyFetchedAt`, cannot tell a completed backfill from a poll, and
trusting it would mark some incomplete histories complete for good; and no old signal says a Safe's
balances were all stored.

So each existing tracked Safe and each DAO's Safe re-syncs once, the first time a workspace holding
it is opened:

- the transfer crawl resumes from its stored progress, so it is short, and the balance rescan after it
  costs one read per token the Safe has touched;
- the backfill runs again, about two Safe API budget units for most Safes, and takes a slot of the
  hourly cap. Every write it makes is keyed, so a second backfill duplicates nothing;
- an admin-added Safe shows `assets` and `transactions` as `unverified` until their parts complete,
  usually within minutes of that first open. A DAO's Safe shows the queue's status with `stale: true`
  meanwhile.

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
`blockNumber`, `lastSeenAt`, the three stamps, `historyTruncated`, `historyFetchedAt`, `queueFetchedAt`), and each transfer crawler's
`lastSync`. Read it as follows:

| What it shows | What is wrong | Where to look |
| --- | --- | --- |
| `historyBackfilledAt: null` | The history backfill never completed: no Safe API key on the worker, the Safe unknown to the Safe transaction service (404), or the budget ran out mid-backfill | `aragon-dao` logs for `safe.refresh` jobs (`Message dropped after the last attempt`) and Safe API errors |
| `historyTruncated: true` (`transactions` stay `partial`) | The Safe has more executions than the backfill reads (`SAFE_API_BACKFILL_HISTORY_PAGES` pages of `SAFE_API_BACKFILL_PAGE_SIZE`). The executions past them, and the native withdraws built from them, are missing; ERC-20 transfers and incoming native deposits come from the chain and are complete. A repair does not run the backfill again | Raise `SAFE_API_BACKFILL_HISTORY_PAGES` on the worker, then re-register the Safe (below) |
| `transfersSyncedAt: null`, a crawler's `lastSync` behind the head | A transfer crawler stopped on a range it could not read, or on an ERC-20 transfer it could not save. The queue retries the job for about 8.5 minutes. A token that fails the same way every time holds the crawl at that block until the cause is fixed | `Crawler stopped on a range it could not read…` or `Safe transfer not saved, stopping its crawl` (with `Error saveAndGetToken` / `Error saving transfer` before it), `Safe transfer crawl stopped short`, then the queue's `Message handler failed; retry scheduled` / `Message dropped after the last attempt` |
| `transfersSyncedAt: null`, `blockNumber: null` | No explorer gave the Safe's creation block, so nothing was crawled. Normal for the first minutes after a new Safe is registered: the queue retries the job for about 8.5 minutes. Past that, the explorer still has not indexed the Safe, or it does not serve the chain | `No creation block for the Safe yet, transfer crawl retried`, then the queue's `Message handler failed; retry scheduled` / `Message dropped after the last attempt` |
| `transfersSyncedAt: null`, no crawler record at all | The transfer job never ran: no `aragon-dao` worker consumes the queue | Worker process and RabbitMQ connection |
| `transfersSyncedAt` set, `assetsSyncedAt: null` (`assetsIndexed: false`) | A balance was not stored in the rescan after the crawl: an RPC failure, token metadata that could not be read, an empty `balanceOf` revert on a token not marked spam, or an aborted write. The queue retries the `safe.assets` job for about a minute. A token that fails the same way every time keeps the assets `unverified` until it is marked spam or the cause is fixed | `Safe balance rescan missed balances` (`failed` names the tokens, the zero address for native), with `syncToken skipped: balance read failed` / `syncToken skipped: token could not be judged` / `syncToken token not found` / `Token does not implement balanceOf` / `error syncToken` / `syncNative skipped: balance read failed` before it; `Unable to queue the Safe balance rescan` when the rescan never ran |
| Stamps set but `/query/accounts` still `indexed: false` or `assetsIndexed: false` | The app's lookup is cached (5 minutes), or the Safe is no longer `tracked` | Reload, or check `tracked` and `blocked` |

Logz.io searches: the crawler's name finds every line of one crawler, e.g.
`"tokenDeposit-ethereum-sepolia-0x…"`; `meta.service:"service:aragon-dao:DaoTransactions" AND level:(error OR warn)`
finds the transfer job's failures and retries. The worker logs to its console too, which is all there is locally
without a `LOGZIO_KEY`.

Once the cause is gone:

- **Transfers and balances only** - `POST <admin-api>/queue/dao-transactions/:address/:network` crawls them again,
  resuming from the saved progress, then queues the balance rescan. No Safe API budget.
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
| `assetsSyncedAt` | When the balance rescan after a transfer crawl last stored every balance it read |
| `historyBackfilledAt` | When a full-depth history backfill last read every page it asked for |
| `historyTruncated` | No backfill has reached the end of the history: the first stopped at its page cap with older history left; the transactions are `partial` |

`source` and `lastSeenAt` are there for a later clean-up of workspace registrations nobody opens;
nothing removes them yet.
