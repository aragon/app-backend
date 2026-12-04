import { Models } from '@dbModels'
import { ISafeAccountSource, NetworksEnum } from '@types'
import { expect } from 'chai'
import * as sinon from 'sinon'

const NETWORK = NetworksEnum.ethereumSepolia
const SAFE = '0x1111111111111111111111111111111111111111'
const OTHER_SAFE = '0x2222222222222222222222222222222222222222'

describe('Model: SafeAccount', () => {
  it('leaves a new sync account untracked with no creation block', async () => {
    const account = await Models.SafeAccount.ensure(NETWORK, SAFE)

    expect(account.tracked).to.be.false
    expect(account.blockNumber).to.be.null
    expect(await Models.SafeAccount.findTracked(NETWORK, SAFE)).to.be.null
  })

  it('keeps sync progress when a Safe is registered again', async () => {
    const queueFetchedAt = new Date('2026-10-15T00:00:00Z')
    const historyFetchedAt = new Date('2026-10-15T00:01:00Z')
    await Models.SafeAccount.create({
      id: Models.SafeAccount.buildId(NETWORK, SAFE),
      network: NETWORK,
      safeAddress: SAFE,
      queueFetchedAt,
      historyFetchedAt,
      queueComplete: true,
      blockNumber: 123,
    })

    await Models.SafeAccount.track(NETWORK, SAFE)
    await Models.SafeAccount.track(NETWORK, SAFE)
    await Models.SafeAccount.ensure(NETWORK, SAFE)
    expect(await Models.SafeAccount.untrack(NETWORK, SAFE)).to.be.true
    const account = await Models.SafeAccount.track(NETWORK, SAFE)

    expect(await Models.SafeAccount.countDocuments()).to.equal(1)
    expect(account).to.include({
      network: NETWORK,
      safeAddress: SAFE,
      tracked: true,
      blockNumber: 123,
      queueComplete: true,
    })
    expect(account.queueFetchedAt).to.deep.equal(queueFetchedAt)
    expect(account.historyFetchedAt).to.deep.equal(historyFetchedAt)
  })

  it('removes only an active registration and keeps the account row', async () => {
    expect(await Models.SafeAccount.untrack(NETWORK, SAFE)).to.be.false
    expect(await Models.SafeAccount.countDocuments()).to.equal(0)
    await Models.SafeAccount.track(NETWORK, SAFE)

    expect(await Models.SafeAccount.untrack(NETWORK, SAFE)).to.be.true
    expect(await Models.SafeAccount.untrack(NETWORK, SAFE)).to.be.false
    expect(await Models.SafeAccount.findTracked(NETWORK, SAFE)).to.be.null
    expect(await Models.SafeAccount.findOne({ id: Models.SafeAccount.buildId(NETWORK, SAFE) })).to.include({
      safeAddress: SAFE,
      tracked: false,
    })
  })

  it('records an admin registration and lets it lift an admin removal', async () => {
    await Models.SafeAccount.track(NETWORK, SAFE)
    expect(await Models.SafeAccount.untrack(NETWORK, SAFE)).to.be.true
    expect(await Models.SafeAccount.findOne({ id: Models.SafeAccount.buildId(NETWORK, SAFE) }).lean()).to.include({
      tracked: false,
      blocked: true,
    })

    const account = await Models.SafeAccount.track(NETWORK, SAFE)

    expect(account).to.include({ tracked: true, blocked: false, source: ISafeAccountSource.admin })
  })

  describe('claim', () => {
    const now = new Date('2026-12-02T10:00:00Z')

    it('registers an unknown Safe for a workspace', async () => {
      expect(await Models.SafeAccount.claim(NETWORK, SAFE, now)).to.be.true

      const account = await Models.SafeAccount.findTracked(NETWORK, SAFE)
      expect(account).to.include({ safeAddress: SAFE, network: NETWORK, source: ISafeAccountSource.workspace })
      expect(account?.lastSeenAt).to.deep.equal(now)
    })

    it('registers a Safe whose row exists untracked and keeps its sync progress', async () => {
      await Models.SafeAccount.ensure(NETWORK, SAFE)
      await Models.SafeAccount.updateOne(
        { id: Models.SafeAccount.buildId(NETWORK, SAFE) },
        { $set: { blockNumber: 7 } },
      )

      expect(await Models.SafeAccount.claim(NETWORK, SAFE, now)).to.be.true

      expect(await Models.SafeAccount.findTracked(NETWORK, SAFE)).to.include({ blockNumber: 7 })
      expect(await Models.SafeAccount.countDocuments()).to.equal(1)
    })

    it('refuses a tracked Safe without changing who registered it', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)

      expect(await Models.SafeAccount.claim(NETWORK, SAFE, now)).to.be.false

      expect(await Models.SafeAccount.findTracked(NETWORK, SAFE)).to.include({ source: ISafeAccountSource.admin })
      expect(await Models.SafeAccount.countDocuments()).to.equal(1)
    })

    it('refuses a Safe an admin removed', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.untrack(NETWORK, SAFE)

      expect(await Models.SafeAccount.claim(NETWORK, SAFE, now)).to.be.false

      expect(await Models.SafeAccount.findTracked(NETWORK, SAFE)).to.be.null
    })

    it('grants one of several concurrent claims', async () => {
      const claims = await Promise.all(Array.from({ length: 5 }, () => Models.SafeAccount.claim(NETWORK, SAFE, now)))

      expect(claims.filter(Boolean)).to.have.length(1)
      expect(await Models.SafeAccount.countDocuments()).to.equal(1)
    })

    it('rethrows a failure that is not a lost race', async () => {
      const error = new Error('database down')
      const stub = sinon.stub(Models.SafeAccount, 'findOneAndUpdate').throws(error)
      try {
        await expect(Models.SafeAccount.claim(NETWORK, SAFE, now)).to.be.rejectedWith(error)
      } finally {
        stub.restore()
      }
    })
  })

  it('releases a workspace claim but never an admin registration', async () => {
    await Models.SafeAccount.claim(NETWORK, SAFE, new Date())
    await Models.SafeAccount.track(NETWORK, OTHER_SAFE)

    await Models.SafeAccount.release(NETWORK, SAFE)
    await Models.SafeAccount.release(NETWORK, OTHER_SAFE)

    expect(await Models.SafeAccount.findTracked(NETWORK, SAFE)).to.be.null
    expect(await Models.SafeAccount.findTracked(NETWORK, OTHER_SAFE)).not.to.be.null
  })

  it('marks tracked Safes as seen at most once a day', async () => {
    const id = Models.SafeAccount.buildId(NETWORK, SAFE)
    const otherId = Models.SafeAccount.buildId(NETWORK, OTHER_SAFE)
    const first = new Date('2026-12-01T00:00:00Z')
    await Models.SafeAccount.track(NETWORK, SAFE)
    await Models.SafeAccount.ensure(NETWORK, OTHER_SAFE)

    await Models.SafeAccount.touch([id, otherId], first)
    await Models.SafeAccount.touch([id], new Date(first.getTime() + 60 * 60 * 1000))
    expect((await Models.SafeAccount.findOne({ id }).lean())?.lastSeenAt).to.deep.equal(first)
    expect((await Models.SafeAccount.findOne({ id: otherId }).lean())?.lastSeenAt).to.be.null

    const nextDay = new Date(first.getTime() + 25 * 60 * 60 * 1000)
    await Models.SafeAccount.touch([id], nextDay)
    expect((await Models.SafeAccount.findOne({ id }).lean())?.lastSeenAt).to.deep.equal(nextDay)
    expect(await Models.SafeAccount.touch([], nextDay)).to.be.undefined
  })

  describe('claimRepair', () => {
    // Built from the raw parts: the models load after the suite is defined.
    const id = `${NETWORK}-${SAFE}`
    const now = new Date('2026-12-02T10:00:00Z')
    const later = (hours: number) => new Date(now.getTime() + hours * 60 * 60 * 1000)

    it('grants a tracked unsynced Safe once a day and marks it seen', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)

      expect(await Models.SafeAccount.claimRepair(id, now)).to.be.true
      expect((await Models.SafeAccount.findOne({ id }).lean())?.lastSeenAt).to.deep.equal(now)
      expect(await Models.SafeAccount.claimRepair(id, later(23))).to.be.false
      expect(await Models.SafeAccount.claimRepair(id, later(25))).to.be.true
    })

    it('waits a day after a workspace registered the Safe, so its first sync can finish', async () => {
      await Models.SafeAccount.claim(NETWORK, SAFE, now)

      expect(await Models.SafeAccount.claimRepair(id, later(1))).to.be.false
      expect(await Models.SafeAccount.claimRepair(id, later(25))).to.be.true
    })

    for (const missing of ['transfers', 'assets', 'history'] as const) {
      it(`grants a Safe whose ${missing} sync is all that is missing`, async () => {
        await Models.SafeAccount.track(NETWORK, SAFE)
        if (missing !== 'transfers') await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, now)
        if (missing !== 'assets') await Models.SafeAccount.markAssetsSynced(NETWORK, SAFE, now)
        if (missing !== 'history') await Models.SafeAccount.markHistoryBackfilled(id, now)

        expect(await Models.SafeAccount.claimRepair(id, now)).to.be.true
      })
    }

    it('refuses a synced, untracked or unknown Safe', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, now)
      await Models.SafeAccount.markAssetsSynced(NETWORK, SAFE, now)
      await Models.SafeAccount.markHistoryBackfilled(id, now)
      await Models.SafeAccount.ensure(NETWORK, OTHER_SAFE)

      expect(await Models.SafeAccount.claimRepair(id, now)).to.be.false
      expect(await Models.SafeAccount.claimRepair(`${NETWORK}-${OTHER_SAFE}`, now)).to.be.false
      expect(await Models.SafeAccount.claimRepair('unknown', now)).to.be.false
    })

    it('refuses a synced Safe whose backfill was truncated, as a repair cannot read deeper', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, now)
      await Models.SafeAccount.markAssetsSynced(NETWORK, SAFE, now)
      await Models.SafeAccount.markHistoryBackfilled(id, now, true)

      expect(await Models.SafeAccount.claimRepair(id, now)).to.be.false
    })

    it('grants one of several concurrent claims', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)

      const claims = await Promise.all(Array.from({ length: 5 }, () => Models.SafeAccount.claimRepair(id, now)))

      expect(claims.filter(Boolean)).to.have.length(1)
    })
  })

  describe('releaseRepair', () => {
    const id = `${NETWORK}-${SAFE}`
    const before = new Date('2026-11-30T10:00:00Z')
    const now = new Date('2026-12-02T10:00:00Z')
    const seen = async () => (await Models.SafeAccount.findOne({ id }).lean())?.lastSeenAt ?? null

    it('puts back the stamp the claim replaced, so the Safe can be claimed again at once', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.updateOne({ id }, { $set: { lastSeenAt: before } })
      await Models.SafeAccount.claimRepair(id, now)

      await Models.SafeAccount.releaseRepair(id, now, before)

      expect(await seen()).to.deep.equal(before)
      expect(await Models.SafeAccount.claimRepair(id, now)).to.be.true
    })

    it('puts back a missing stamp', async () => {
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.claimRepair(id, now)

      await Models.SafeAccount.releaseRepair(id, now, null)

      expect(await seen()).to.be.null
    })

    it('keeps a stamp another write set since the claim', async () => {
      const after = new Date(now.getTime() + 1000)
      await Models.SafeAccount.track(NETWORK, SAFE)
      await Models.SafeAccount.claimRepair(id, now)
      await Models.SafeAccount.updateOne({ id }, { $set: { lastSeenAt: after } })

      await Models.SafeAccount.releaseRepair(id, now, null)

      expect(await seen()).to.deep.equal(after)
    })
  })

  it('moves the transfer sync stamp only forward', async () => {
    const id = Models.SafeAccount.buildId(NETWORK, SAFE)
    const later = new Date('2026-12-02T00:00:00Z')
    await Models.SafeAccount.track(NETWORK, SAFE)

    await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, later)
    await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, new Date('2026-12-01T00:00:00Z'))

    expect((await Models.SafeAccount.findOne({ id }).lean())?.transfersSyncedAt).to.deep.equal(later)
  })

  it('moves the backfill stamp only forward and counts a Safe synced only with both stamps', async () => {
    const id = Models.SafeAccount.buildId(NETWORK, SAFE)
    const later = new Date('2026-12-02T00:00:00Z')
    await Models.SafeAccount.track(NETWORK, SAFE)

    await Models.SafeAccount.markHistoryBackfilled(id, later)
    await Models.SafeAccount.markHistoryBackfilled(id, new Date('2026-12-01T00:00:00Z'))
    const backfilled = await Models.SafeAccount.findOne({ id }).lean()
    expect(backfilled?.historyBackfilledAt).to.deep.equal(later)
    expect(Models.SafeAccount.isSynced(backfilled!)).to.be.false

    await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, later)
    expect(Models.SafeAccount.isSynced((await Models.SafeAccount.findOne({ id }).lean())!)).to.be.true
  })

  it('writes the truncated flag with the backfill stamp, so only a newer backfill changes it', async () => {
    const id = Models.SafeAccount.buildId(NETWORK, SAFE)
    const first = new Date('2026-12-01T00:00:00Z')
    const second = new Date('2026-12-02T00:00:00Z')
    const read = async () => await Models.SafeAccount.findOne({ id }).lean()
    await Models.SafeAccount.track(NETWORK, SAFE)
    expect((await read())?.historyTruncated).to.be.false

    await Models.SafeAccount.markHistoryBackfilled(id, first, true)
    expect(await read()).to.include({ historyTruncated: true })
    // Truncated history is still a completed backfill.
    await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, first)
    expect(Models.SafeAccount.isSynced((await read())!)).to.be.true

    // A newer backfill that reached the end clears it; an older one cannot set it back.
    await Models.SafeAccount.markHistoryBackfilled(id, second, false)
    await Models.SafeAccount.markHistoryBackfilled(id, first, true)
    expect(await read()).to.include({ historyTruncated: false })
    expect((await read())?.historyBackfilledAt).to.deep.equal(second)
  })

  it('moves the asset sync stamp only forward and counts a Safe fully synced only with all three stamps', async () => {
    const id = Models.SafeAccount.buildId(NETWORK, SAFE)
    const later = new Date('2026-12-02T00:00:00Z')
    await Models.SafeAccount.track(NETWORK, SAFE)
    await Models.SafeAccount.markTransfersSynced(NETWORK, SAFE, later)
    await Models.SafeAccount.markHistoryBackfilled(id, later)
    const synced = await Models.SafeAccount.findOne({ id }).lean()
    // Transactions are complete without the balances; the first sync is not.
    expect(Models.SafeAccount.isSynced(synced!)).to.be.true
    expect(Models.SafeAccount.isFullySynced(synced!)).to.be.false

    await Models.SafeAccount.markAssetsSynced(NETWORK, SAFE, later)
    await Models.SafeAccount.markAssetsSynced(NETWORK, SAFE, new Date('2026-12-01T00:00:00Z'))
    const full = await Models.SafeAccount.findOne({ id }).lean()
    expect(full?.assetsSyncedAt).to.deep.equal(later)
    expect(Models.SafeAccount.isFullySynced(full!)).to.be.true
  })

  it('does not stamp the balances of a Safe untracked during its rescan, so an admin add starts unverified', async () => {
    const id = Models.SafeAccount.buildId(NETWORK, SAFE)
    await Models.SafeAccount.track(NETWORK, SAFE)
    await Models.SafeAccount.untrack(NETWORK, SAFE)

    await Models.SafeAccount.markAssetsSynced(NETWORK, SAFE, new Date('2026-12-02T00:00:00Z'))
    await Models.SafeAccount.track(NETWORK, SAFE)

    expect((await Models.SafeAccount.findOne({ id }).lean())?.assetsSyncedAt).to.be.null
  })

  it('lists only registered Safes on the requested network', async () => {
    await Models.SafeAccount.track(NETWORK, SAFE)
    await Models.SafeAccount.track(NETWORK, OTHER_SAFE)
    await Models.SafeAccount.track(NetworksEnum.ethereumMainnet, OTHER_SAFE)
    await Models.SafeAccount.untrack(NETWORK, OTHER_SAFE)

    expect((await Models.SafeAccount.findAllTracked(NETWORK)).map(row => row.safeAddress)).to.deep.equal([SAFE])
    expect(
      (await Models.SafeAccount.findAllTracked(NetworksEnum.ethereumMainnet)).map(row => row.safeAddress),
    ).to.deep.equal([OTHER_SAFE])
    expect(await Models.SafeAccount.findTracked(NetworksEnum.ethereumMainnet, SAFE)).to.be.null
    expect(await Models.SafeAccount.findTracked(NETWORK, SAFE)).to.include({ tracked: true, safeAddress: SAFE })
  })
})
