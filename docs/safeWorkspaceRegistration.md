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
| `deferred` | The hourly registration cap is reached. Carries `retryAfter` (seconds) | Ask again on a later open |
| `unsupported` | Not a Safe, a chain with no Safe transaction service, or a Safe an admin removed. May carry `error.code` | Nothing; asking again changes nothing |
| `unavailable` | The Safe check or the job queue failed. May carry `error.code` and `retryAfter` | Ask again on the next open |

The call is idempotent and cheap once every Safe is tracked (two indexed reads, and at most one write
per Safe a day), so the app calls it
on each open, fire-and-forget, and never blocks a page on it.

## Coverage after registration

Registration is not instant: the first sync crawls the Safe's transfers from its creation block.

| Resource | Before the first transfer crawl reaches the head | After |
| --- | --- | --- |
| `assets` | `source: index`, `unverified` | `source: index`, `available` |
| `transactions` | `source: safe`, `unverified` - a DAO's Safe: the pending queue's status with `stale: true`, see below | `source: safe`, the pending queue's `available` / `partial` (+ `stale`) |
| `proposals` | `unverified` | `unverified` - a Safe has no indexed proposals |
| `todo` | the pending queue's status | unchanged - the to-do list holds pending rows only |

`/v2/workspaces/query/accounts` reports `tracked: true` for a registered Safe and `indexed: true`
once its transfers are synced.

## A DAO's Safe

A Safe some DAO uses as a stage body or as a process keeps the status it had: its `transactions`
coverage comes from its pending queue, registered or not, synced or not. Until its transfers are
indexed it also carries `stale: true` - the list is shown and may be behind - which queues no queue
pull. Once synced it reads exactly like a standalone registered Safe. Nothing
a DAO reads changes either - DAO assets, transactions and metrics are keyed by the DAO address, and
its member count reads owners that registration does not touch.

Registration only adds what such a Safe never had, its own transfers and assets. Because its owners
and its Safe history are already stored by the DAO association, registering it:

- skips the onchain Safe check and the hourly cap - the set of DAO Safes is bounded by what DAOs
  install, so it is no abuse vector, and a rollout cannot be held back by the cap,
- runs its first sync in repair mode: no history backfill when history is stored, so no Safe API
  budget - only the transfer crawl from its creation block.

## Guards

- **Idempotent claim.** `SafeAccount.claim` flips `tracked` atomically; only the request that flips
  it queues the first sync, however many workspaces open at once.
- **Onchain check first.** The Safe is read from chain through the gateway (cached, no Safe API
  budget) before anything is written.
- **Hourly cap.** `SAFE_REGISTRATION_PUBLIC_PER_HOUR` (default 50) new registrations per hour across
  every caller. Zero turns workspace registration off. Admin registration, and registration of a
  Safe a DAO uses, are not capped.
- **Admin removal sticks.** `DELETE /safes/:network/:address` sets `blocked`; only an admin add
  clears it.
- **No orphan registrations.** If the first sync cannot be queued, the claim is released and the
  cap slot refunded, so the next open tries again.

## Repair

A first sync can also fail after it was queued, and nothing else retries it: the transfer job logs
and swallows its errors, a crawler can stop partway, the creation block may not be found, and the
`safe.track` job is dropped after its last retry. Each leaves the Safe tracked with no
`transfersSyncedAt`, so its coverage stays `unverified`.

So when an open finds a tracked Safe with no `transfersSyncedAt`, the backend queues `safe.track`
again with `repair: true`. Repair mode:

- seeds the owners if they are missing,
- rebuilds native withdraws from the stored executions,
- queues the history backfill **only if no history page was ever stored**, so it spends no Safe API
  budget on a Safe whose backfill ran,
- re-runs the transfer crawl, which resumes from its stored progress.

The answer to the app is still `tracked`. A repair is claimed atomically by moving `lastSeenAt`, so
it runs at most once a day per Safe and once across concurrent opens. A Safe a workspace just
registered has `lastSeenAt` set to that moment, so its first sync gets a day before any repair.

This also covers Safes registered before the sync stamp existed: they have no `lastSeenAt`, so the
first open of a workspace holding one repairs it.

Each registration of a Safe no DAO uses costs a full-depth history backfill - two Safe API budget units for most Safes, up
to `SAFE_API_BACKFILL_HISTORY_PAGES + 1` - and a transfer crawl from the Safe's creation block.

## Stored per Safe (`SafeAccount`)

| Field | Meaning |
| --- | --- |
| `tracked` | Registered, by an admin or a workspace |
| `source` | `admin` or `workspace`; null on rows registered before it was recorded (admin) |
| `blocked` | An admin removed it; a workspace cannot register it again |
| `lastSeenAt` | When a workspace last asked for it, moved at most once a day |
| `transfersSyncedAt` | When a transfer crawl last reached the head with no crawler stopped by an error |

`source` and `lastSeenAt` are there for a later clean-up of workspace registrations nobody opens;
nothing removes them yet.
