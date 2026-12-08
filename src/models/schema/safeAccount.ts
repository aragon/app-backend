/**
 * Per-Safe sync state: when the queue, the history, the transfers and the balances were last pulled into the store,
 * and whether the Safe is registered for tracking - by an admin, or by a workspace that holds it.
 */

import { index, modelOptions, prop } from '@typegoose/typegoose'
import { type HexAddress, ICollectionNames, ISafeAccountSource, NetworksEnum } from '@types'
import { Model } from 'mongoose'

const customName = ICollectionNames.SafeAccount

@modelOptions({
  schemaOptions: {
    id: false,
    timestamps: true,
    collection: customName,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
  options: {
    customName,
  },
})
@index({ network: 1, tracked: 1 })
export default class SafeAccount extends Model {
  @prop({ type: () => String, required: true, unique: true })
  public id!: string

  @prop({ type: () => String, required: true, enum: NetworksEnum })
  public network!: NetworksEnum

  @prop({ type: () => String, required: true })
  public safeAddress!: HexAddress

  /** When the queue was last pulled into the store. Null before the first pull. */
  @prop({ type: () => Date, default: null })
  public queueFetchedAt!: Date | null

  /** When history page 0 was last pulled into the store. Null before the first pull. */
  @prop({ type: () => Date, default: null })
  public historyFetchedAt!: Date | null

  /** The last queue pull fit in one page. False means rows past the page are not in the store. */
  @prop({ type: () => Boolean, default: null })
  public queueComplete!: boolean | null

  /** True only for a registered Safe: by an admin, or by a workspace that holds it. */
  @prop({ type: () => Boolean, default: false })
  public tracked!: boolean

  /** Who registered the Safe. Null on a row registered before this was recorded, which reads as admin. */
  @prop({ type: () => String, default: null })
  public source!: ISafeAccountSource | null

  /** An admin removed the Safe. A workspace cannot register it again; only an admin add clears it. */
  @prop({ type: () => Boolean, default: false })
  public blocked!: boolean

  /** When a workspace last asked for the Safe, moved forward at most once a day. */
  @prop({ type: () => Date, default: null })
  public lastSeenAt!: Date | null

  /** When a transfer crawl last reached the chain head with no crawler stopped by an error. Null before the first. */
  @prop({ type: () => Date, default: null })
  public transfersSyncedAt!: Date | null

  /**
   * When a balance rescan after a transfer crawl last stored the balance of every token the Safe's transfers name,
   * and its native balance, with no read failing. This, not `transfersSyncedAt`, makes its assets complete: the crawl
   * only queues balance updates, which land later, or never when a read fails. Null before the first.
   */
  @prop({ type: () => Date, default: null })
  public assetsSyncedAt!: Date | null

  /**
   * When a full-depth history backfill last read every page it asked for. Unlike `historyFetchedAt`,
   * which any page-zero poll moves, this says the stored history - and the native withdraws built
   * from it - reaches as deep as a backfill goes. Null before the first.
   */
  @prop({ type: () => Date, default: null })
  public historyBackfilledAt!: Date | null

  /**
   * No backfill has reached the end of the history: the first stopped at its page cap with older history
   * left, so the executions past it, and the native withdraws built from them, are not stored and the
   * Safe's transactions are `partial`. A later backfill that reaches the end clears it; once one has, a
   * later one cut off by the cap does not set it again (see `SafeServiceModule.syncStore`).
   */
  @prop({ type: () => Boolean, default: false })
  public historyTruncated!: boolean

  /** Where the transfer crawl starts: the Safe's creation block. */
  @prop({ type: () => Number, default: null })
  public blockNumber!: number | null

  static buildId(network: NetworksEnum, safeAddress: string): string {
    return `${network}-${safeAddress}`
  }

  /** The row for a Safe, created on first sight so every later stamp is a plain forward-only `$set`. */
  static async ensure(network: NetworksEnum, safeAddress: HexAddress) {
    const id = this.buildId(network, safeAddress)
    return await this.findOneAndUpdate(
      { id },
      { $setOnInsert: { network, safeAddress } },
      { upsert: true, returnDocument: 'after' },
    ).lean()
  }

  /** Only moves forward, so an older page cannot pair its flags with a newer stamp. */
  static async stamp(
    id: string,
    field: 'queueFetchedAt' | 'historyFetchedAt',
    at: number,
    extra: Record<string, unknown> = {},
  ) {
    return await this.updateOne(
      { id, $or: [{ [field]: null }, { [field]: { $lt: new Date(at) } }] },
      { $set: { [field]: new Date(at), ...extra } },
    )
  }

  /** An admin registration: always applies, and lifts an earlier admin removal. */
  static async track(network: NetworksEnum, safeAddress: HexAddress) {
    return this.findOneAndUpdate(
      { id: this.buildId(network, safeAddress) },
      {
        $set: { tracked: true, blocked: false, source: ISafeAccountSource.admin },
        $setOnInsert: { network, safeAddress },
      },
      { upsert: true, returnDocument: 'after' },
    ).lean()
  }

  /** An admin removal. It sticks: a workspace cannot register the Safe again until an admin adds it. */
  static async untrack(network: NetworksEnum, safeAddress: HexAddress): Promise<boolean> {
    const result = await this.updateOne(
      { id: this.buildId(network, safeAddress), tracked: true },
      { $set: { tracked: false, blocked: true } },
    )
    return result.matchedCount > 0
  }

  /**
   * A workspace registration. True only for the one caller that turned the Safe from untracked to
   * tracked, so concurrent requests queue a single first sync between them. False for a Safe already
   * tracked or blocked: the filter misses an existing row, the upsert collides with its unique `id`,
   * and the collision is that answer.
   */
  static async claim(network: NetworksEnum, safeAddress: HexAddress, now: Date): Promise<boolean> {
    try {
      const row = await this.findOneAndUpdate(
        { id: this.buildId(network, safeAddress), tracked: { $ne: true }, blocked: { $ne: true } },
        {
          $set: { tracked: true, source: ISafeAccountSource.workspace, lastSeenAt: now },
          $setOnInsert: { network, safeAddress },
        },
        { upsert: true, returnDocument: 'after' },
      ).lean()
      return row != null
    } catch (error) {
      if (error != null && typeof error === 'object' && 'code' in error && error.code === 11000) return false
      throw error
    }
  }

  /** Undo a workspace claim whose first sync could not be queued. An admin registration made since is kept. */
  static async release(network: NetworksEnum, safeAddress: HexAddress) {
    return await this.updateOne(
      { id: this.buildId(network, safeAddress), tracked: true, source: ISafeAccountSource.workspace },
      { $set: { tracked: false } },
    )
  }

  /** How often a workspace open may write `lastSeenAt`, and so how often it may repair an unsynced Safe. */
  static readonly SEEN_INTERVAL_MS = 24 * 60 * 60 * 1000

  static _seenDue(now: Date) {
    return { $or: [{ lastSeenAt: null }, { lastSeenAt: { $lt: new Date(now.getTime() - this.SEEN_INTERVAL_MS) } }] }
  }

  /** Mark tracked Safes as asked for by a workspace, at most once a day each so an open costs no write. */
  static async touch(ids: string[], now: Date) {
    if (!ids.length) return
    return await this.updateMany(
      { id: { $in: ids }, tracked: true, ...this._seenDue(now) },
      { $set: { lastSeenAt: now } },
    )
  }

  /** A tracked Safe whose first sync did not finish misses one of these stamps. */
  static _unsynced() {
    return { $or: [{ transfersSyncedAt: null }, { assetsSyncedAt: null }, { historyBackfilledAt: null }] }
  }

  /**
   * Mark a tracked Safe whose first sync did not finish - no transfer or asset sync stamp, or no
   * completed backfill - as seen, and true when that is due, so this caller may queue a repair. At most
   * once a day, and one caller of several.
   */
  static async claimRepair(id: string, now: Date): Promise<boolean> {
    const result = await this.updateOne(
      {
        id,
        tracked: true,
        $and: [this._unsynced(), this._seenDue(now)],
      },
      { $set: { lastSeenAt: now } },
    )
    return result.modifiedCount > 0
  }

  /**
   * Undo a repair claim whose job could not be queued, so the next open may repair again: puts back the
   * `lastSeenAt` the claim replaced. Only while the claim's own stamp is still there, so a later write wins.
   */
  static async releaseRepair(id: string, claimedAt: Date, previous: Date | null) {
    return await this.updateOne({ id, lastSeenAt: claimedAt }, { $set: { lastSeenAt: previous } })
  }

  /**
   * Tracked Safes whose first sync has not finished, by how they were registered: how many miss the
   * transfer stamp, the asset stamp and the backfill stamp. A missing field counts as missing, like a
   * null one. A full scan of the tracked rows, small enough to run at every metrics collection.
   */
  static async unsyncedCounts(): Promise<
    { source: ISafeAccountSource | null; transfers: number; assets: number; history: number }[]
  > {
    const missing = (field: string) => ({ $sum: { $cond: [{ $eq: [{ $ifNull: [`$${field}`, null] }, null] }, 1, 0] } })
    const rows: { _id: ISafeAccountSource | null; transfers: number; assets: number; history: number }[] =
      await this.aggregate([
        { $match: { tracked: true, ...this._unsynced() } },
        {
          $group: {
            _id: '$source',
            transfers: missing('transfersSyncedAt'),
            assets: missing('assetsSyncedAt'),
            history: missing('historyBackfilledAt'),
          },
        },
      ])
    return rows.map(({ _id, transfers, assets, history }) => ({ source: _id ?? null, transfers, assets, history }))
  }

  /** Synced: transfers crawled to the head and history backfilled to its full depth, so its transactions are complete. */
  static isSynced(row: Pick<SafeAccount, 'transfersSyncedAt' | 'historyBackfilledAt'>): boolean {
    return row.transfersSyncedAt != null && row.historyBackfilledAt != null
  }

  /** Every part of the first sync finished: synced, and its balances stored too. Short of this a repair is due. */
  static isFullySynced(
    row: Pick<SafeAccount, 'transfersSyncedAt' | 'assetsSyncedAt' | 'historyBackfilledAt'>,
  ): boolean {
    return SafeAccount.isSynced(row) && row.assetsSyncedAt != null
  }

  /**
   * A full-depth backfill read every page it asked for, `truncated` when older history was left past them.
   * Only moves forward, so an older backfill cannot pair its flag with a newer stamp.
   */
  static async markHistoryBackfilled(id: string, at: Date, truncated = false) {
    return await this.updateOne(
      { id, $or: [{ historyBackfilledAt: null }, { historyBackfilledAt: { $lt: at } }] },
      { $set: { historyBackfilledAt: at, historyTruncated: truncated } },
    )
  }

  /** A transfer crawl reached the chain head cleanly. Only moves forward. */
  static async markTransfersSynced(network: NetworksEnum, safeAddress: HexAddress, at: Date) {
    return await this.updateOne(
      {
        id: this.buildId(network, safeAddress),
        $or: [{ transfersSyncedAt: null }, { transfersSyncedAt: { $lt: at } }],
      },
      { $set: { transfersSyncedAt: at } },
    )
  }

  /**
   * A balance rescan stored every balance it read. Only moves forward, and only on a Safe still tracked: one
   * untracked mid-rescan gets no realtime balance updates, and an admin add would bring the stamp back with it.
   */
  static async markAssetsSynced(network: NetworksEnum, safeAddress: HexAddress, at: Date) {
    return await this.updateOne(
      {
        id: this.buildId(network, safeAddress),
        tracked: true,
        $or: [{ assetsSyncedAt: null }, { assetsSyncedAt: { $lt: at } }],
      },
      { $set: { assetsSyncedAt: at } },
    )
  }

  static async findTracked(network: NetworksEnum, safeAddress: HexAddress) {
    return this.findOne({ id: this.buildId(network, safeAddress), tracked: true }).lean()
  }

  static async findAllTracked(network: NetworksEnum) {
    return await this.find({ network, tracked: true }, { safeAddress: 1 }).lean()
  }
}
