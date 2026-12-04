import { Models } from '@dbModels'
import CoinGeckoHelper from '@helpers/coinGecko'
import RabbitMQHelper from '@helpers/rabbitMQ'
import TokenSpam from '@helpers/tokenSpam'
import TokenUtils from '@helpers/tokenUtils'
import utils from '@helpers/utils'
import Web3Helper from '@helpers/web3'
import Web3Utils from '@helpers/web3Utils'
import logger from '@logger'
import type Asset from '@models/schema/asset'
import type Dao from '@models/schema/dao'
import type Token from '@models/schema/token'
import DaoOrSafe from '@modules/daoOrSafe'
import DbTx from '@modules/dbTx'
import { ProxyToken } from '@modules/proxyToken'
import { DaoMetrics } from '@services/aragon-dao/daoMetrics'
import {
  EnumQueueName,
  type HexAddress,
  type IQueueSafeAssets,
  ITokenType,
  ITransactionType,
  type NetworksEnum,
  SpamSource,
} from '@types'
import { formatUnits } from 'ethers'
import type { ClientSession } from 'mongoose'

const llo = logger.logMeta.bind(null, { service: 'service:dao:DaoAssets' })

/**
 * A registered Safe's balance rescan could not store every balance. Thrown so the queue's bounded retry runs the
 * job again, and carries the tokens it missed - the zero address for the native balance - for the log.
 */
export class SafeAssetSyncError extends Error {
  readonly failed: HexAddress[]

  constructor(failed: HexAddress[]) {
    super(`Safe balance rescan missed ${failed.length} balance(s): ${failed.join(', ')}`)
    this.name = 'SafeAssetSyncError'
    this.failed = failed
  }
}

export const DaoAssets = {
  start: async ({ daoAddress, network }: { daoAddress: HexAddress; network: NetworksEnum }) => {
    const startTime = Date.now()
    logger.verbose('Start DaoAssets', llo({ startTime }))

    const daoDb = await Models.Dao.findByAddress(daoAddress, network)
    if (!daoDb) return
    await DaoAssets.onDocument(daoDb)

    const duration = Date.now() - startTime
    logger.verbose('End DaoAssets', llo({ daoId: daoDb.id, duration: `${duration}ms` }))
  },

  onDocument: async (document: Dao) => {
    await DaoAssets.assets(document)
    await DaoMetrics.start({ daoAddress: document.address, network: document.network })
  },

  /**
   * Runs one Asset write in a transaction and throws unless it committed. `DbTx.safeCommit` logs an aborted
   * commit and resolves, and `executeTxFn` resolves with the existing row on a duplicate key: either way the
   * write is gone while the caller would count the balance as stored.
   */
  _commitAssetWrite: async (write: (session: ClientSession) => Promise<void>) => {
    const committed = await DbTx.executeTxFn(async ({ session }: { session: ClientSession }) => {
      await write(session)
      await session.commitTransaction()
      return true
    })
    if (committed !== true) throw new Error('Asset write did not commit')
  },

  /**
   * Upserts a single Asset row (find → update/create → commit) from an authoritative balance.
   * Every write path funnels through here via `_applyTokenBalance`.
   */
  _upsertAsset: async ({
    daoAddress,
    tokenAddress,
    network,
    amount,
    token,
    label,
  }: {
    daoAddress: HexAddress
    tokenAddress: HexAddress
    network: NetworksEnum
    amount: string
    token: any
    label: string
  }) => {
    let logDb: any = null
    let updated = false
    await DaoAssets._commitAssetWrite(async session => {
      const existingAssetDb = await Models.Asset.findExistingLog({ daoAddress, tokenAddress, network }, { session })

      const rawData: Partial<Asset> = {
        amount,
        network,
        daoAddress,
        tokenAddress,
        amountUsd: Web3Utils.convertBalanceToUsd(amount, token?.priceUsd || '0', token?.decimals || 0),
      }

      updated = !!existingAssetDb
      logDb = existingAssetDb
        ? await existingAssetDb.update(rawData, { session })
        : await Models.Asset.create(rawData, { session } as any)
    })
    logger.verbose(updated ? `Update ${label}` : `New ${label}`, llo({ logId: logDb?.id }))
  },

  /**
   * Targeted single-token asset sync. Driven per individual transfer (in/out) from
   * `DaoTransferHandler`, where the exact token that moved is already known, and reused by the
   * bulk `assets()` rescan for every known token. Reads the token's live on-chain balance
   * (direct `balanceOf` at latest) and upserts just that Asset row, or removes it once the
   * balance reaches a confirmed zero.
   *
   * Resolves `true` once the token is settled: its balance stored, or its row removed because the
   * token is confirmed out of the balances (spam, non-fungible). `false` whenever that is not known -
   * a read or a write failed, the token could not be judged, its balance could not be read while it
   * stays in, or the holder is no longer a DAO or a tracked Safe - and the stored row, kept as it was,
   * may be stale or missing. Nothing retries that here, so a caller that needs every balance acts on it.
   */
  syncToken: async ({
    daoAddress,
    tokenAddress,
    network,
    skipMetrics,
  }: {
    daoAddress: HexAddress
    tokenAddress: HexAddress
    network: NetworksEnum
    skipMetrics?: boolean
  }): Promise<boolean> => {
    try {
      const dao = Web3Utils.parseAddress(daoAddress) || daoAddress
      // Skipped, not stored: a Safe untracked mid-rescan must not count as having its balances.
      if (!(await DaoOrSafe.isDaoOrSafe(network, dao))) return false
      const token = Web3Utils.parseAddress(tokenAddress) || tokenAddress

      if (TokenUtils.isNativeTokenAlias(token, network)) {
        logger.verbose(
          'syncToken redirected: native ERC20 alias',
          llo({ daoAddress: dao, tokenAddress: token, network }),
        )
        await DaoAssets._applyTokenBalance({
          daoAddress: dao,
          tokenAddress: token,
          network,
          amount: '0',
          token: null,
        })
        return await DaoAssets.syncNative({ daoAddress: dao, network, skipMetrics })
      }

      const syncability = await TokenUtils.tokenSyncability(token, network)
      // A failed lookup is not a spam verdict: keep the row as it is rather than drop a real balance.
      if (syncability === 'unknown') {
        logger.warn(
          'syncToken skipped: token could not be judged',
          llo({ daoAddress: dao, tokenAddress: token, network }),
        )
        return false
      }
      if (syncability === 'excluded') {
        logger.warn('Skip Token Asset: Marked as spam', llo({ tokenAddress: token }))
        await DaoAssets._applyTokenBalance({ daoAddress: dao, tokenAddress: token, network, amount: '0', token: null })
        if (!skipMetrics) await DaoMetrics.start({ daoAddress: dao, network })
        return true
      }

      const tokenDb = await ProxyToken.saveAndGetToken(token, network)
      if (!tokenDb) {
        logger.error('syncToken token not found', llo({ daoAddress: dao, tokenAddress: token, network }))
        return false
      }

      if (tokenDb.type === ITokenType.ERC721 || tokenDb.type === ITokenType.ERC1155) {
        logger.warn(
          'syncToken skipped: non-fungible token',
          llo({ daoAddress: dao, tokenAddress: token, network, type: tokenDb.type }),
        )
        await DaoAssets._applyTokenBalance({ daoAddress: dao, tokenAddress: token, network, amount: '0', token: null })
        if (!skipMetrics) await DaoMetrics.start({ daoAddress: dao, network })
        return true
      }

      const { balance: rawBalance, unreadable } = await Web3Helper.getERC20BalanceResult(dao, token, network)

      // Settled only once marked spam and its row removed. An empty revert is not proof that `balanceOf` is
      // missing - an overloaded RPC answers `0x` too - so a token that stays in keeps its row, unverified.
      if (unreadable) {
        const marked = await DaoAssets._handleUnreadableToken({
          daoAddress: dao,
          tokenAddress: token,
          network,
          token: tokenDb,
        })
        if (marked && !skipMetrics) await DaoMetrics.start({ daoAddress: dao, network })
        return marked
      }

      if (rawBalance === null) {
        logger.warn('syncToken skipped: balance read failed', llo({ daoAddress: dao, tokenAddress: token, network }))
        return false
      }

      const amount = formatUnits(rawBalance, tokenDb.decimals || 0)
      await DaoAssets._applyTokenBalance({ daoAddress: dao, tokenAddress: token, network, amount, token: tokenDb })
      if (!skipMetrics) await DaoMetrics.start({ daoAddress: dao, network })
      return true
    } catch (error) {
      logger.error('error syncToken', llo({ daoAddress, tokenAddress, network, error }))
      return false
    }
  },

  /**
   * Targeted native-balance sync. Same idea as `syncToken` but for the DAO's native coin,
   * driven by native deposit/withdraw transfers. Reads the live balance and upserts (or removes)
   * the zero-address Asset row. Resolves like `syncToken`: `false` when the balance was not stored.
   */
  syncNative: async ({
    daoAddress,
    network,
    skipMetrics,
  }: {
    daoAddress: HexAddress
    network: NetworksEnum
    skipMetrics?: boolean
  }): Promise<boolean> => {
    try {
      const dao = Web3Utils.parseAddress(daoAddress) || daoAddress
      if (!(await DaoOrSafe.isDaoOrSafe(network, dao))) return false

      const tokenDb = await ProxyToken.saveAndGetToken(utils.zeroAddress, network)
      if (!tokenDb) {
        logger.error('syncNative token not found', llo({ daoAddress: dao, network }))
        return false
      }

      const rawBalance = await Web3Helper.getNativeBalance(dao, network)
      if (rawBalance === null || rawBalance === undefined) {
        logger.warn('syncNative skipped: balance read failed', llo({ daoAddress: dao, network }))
        return false
      }

      const amount = formatUnits(BigInt(rawBalance), tokenDb.decimals || 0)
      await DaoAssets._applyTokenBalance({
        daoAddress: dao,
        tokenAddress: utils.zeroAddress,
        network,
        amount,
        token: tokenDb,
      })
      if (!skipMetrics) await DaoMetrics.start({ daoAddress: dao, network })
      return true
    } catch (error) {
      logger.error('error syncNative', llo({ daoAddress, network, error }))
      return false
    }
  },

  _handleUnreadableToken: async ({
    daoAddress,
    tokenAddress,
    network,
    token,
  }: {
    daoAddress: HexAddress
    tokenAddress: HexAddress
    network: NetworksEnum
    token: Token
  }): Promise<boolean> => {
    const verdict = TokenSpam.evaluate({
      name: token.name || '',
      symbol: token.symbol || '',
      logo: token.logo || null,
      tokenType: token.type,
      isGovernance: token.isGovernance,
      isTestnet: CoinGeckoHelper.isTestNetwork(network),
      coinGeckoInfo: null,
      extraSignals: [TokenSpam.UNREADABLE_BALANCE_SIGNAL],
    })

    if (!verdict.isSpam) {
      return false
    }

    await token.update({
      isSpam: true,
      spamScore: Math.max(token.spamScore || 0, verdict.spamScore),
      spamSource: SpamSource.UNREADABLE,
    })

    logger.warn(
      'Marked token as spam: balanceOf unreadable',
      llo({ daoAddress, tokenAddress, network, tokenName: token.name, tokenSymbol: token.symbol }),
    )

    await DaoAssets._applyTokenBalance({ daoAddress, tokenAddress, network, amount: '0', token: null })
    return true
  },

  /**
   * Upserts a single Asset row from an authoritative balance, or removes it on a confirmed zero.
   * Shared by the targeted `syncToken` / `syncNative` paths. Only ever touches the one token —
   * never a bulk `$nin` delete.
   */
  _applyTokenBalance: async ({
    daoAddress,
    tokenAddress,
    network,
    amount,
    token,
  }: {
    daoAddress: HexAddress
    tokenAddress: HexAddress
    network: NetworksEnum
    amount: string
    token: any
  }) => {
    if (Number(amount) > 0) {
      await DaoAssets._upsertAsset({ daoAddress, tokenAddress, network, amount, token, label: 'Asset (targeted)' })
      return
    }

    await DaoAssets._commitAssetWrite(async session => {
      const existingAssetDb = await Models.Asset.findExistingLog({ daoAddress, tokenAddress, network }, { session })
      if (existingAssetDb) {
        await Models.Asset.deleteMany({ daoAddress, tokenAddress, network }, { session })
        logger.verbose('Deleted zero-balance asset', llo({ daoAddress, tokenAddress, network }))
      }
    })
  },

  /**
   * Full asset rescan, admin-triggered. Re-verifies every token the DAO has ever touched — the
   * union of its erc20 transfer history and its existing Asset rows — against the chain, via the
   * same targeted `syncToken` / `syncNative` primitives the per-transfer path uses. No third-party
   * balance enumeration (Alchemy enhanced API / explorers): the token universe comes from our own
   * indexed transfers, and every row change is confirmed by a direct `balanceOf` / `eth_getBalance`
   * read — a zero-balance row is only ever deleted on a confirmed on-chain zero, never via a blind
   * `$nin` prune against a possibly-incomplete external list.
   */
  assets: async (document: Dao) => {
    try {
      return await DaoAssets.rescan({ address: document.address, network: document.network })
    } catch (error) {
      logger.error('Error DaoAssets', llo({ error, logId: document.id }))
    }
  },

  /**
   * The `safe.assets` job, queued by a registered Safe's transfer crawl once it reaches the head: rescan its
   * balances and stamp `assetsSyncedAt` when every one is stored. A missed balance throws `SafeAssetSyncError`
   * for the queue's bounded retry, which repeats the rescan alone - never the crawl, nor an admin reset before it.
   * Stamped with this job's start: every balance it stored was read after then.
   */
  syncSafe: async ({ network, address }: IQueueSafeAssets) => {
    const startedAt = new Date()
    // Untracked since the crawl queued it: nothing to stamp, and its reads would only fail.
    if (!(await Models.SafeAccount.findTracked(network, address))) return

    const { failed } = await DaoAssets.rescan({ address, network })
    if (failed.length > 0) {
      logger.warn('Safe balance rescan missed balances', llo({ address, network, failed }))
      throw new SafeAssetSyncError(failed)
    }
    await Models.SafeAccount.markAssetsSynced(network, address, startedAt)
  },

  /** Queue `syncSafe` for a Safe. */
  queueSafeSync: async ({ network, address }: IQueueSafeAssets) => {
    await RabbitMQHelper.sendMessage(
      EnumQueueName.safeAssets,
      { id: `safe-assets-${network}-${address}`, params: { network, address } },
      { throwOnError: true },
    )
  },

  /**
   * The rescan behind `assets`, for any holder: a DAO, or a registered Safe after its transfer crawl.
   * `failed` lists the tokens whose balance was not stored - the zero address for the native balance -
   * so a caller can tell a complete rescan from one to retry. Throws when the token universe or a
   * native alias cleanup cannot be read or written.
   */
  rescan: async ({
    address,
    network,
  }: {
    address: HexAddress
    network: NetworksEnum
  }): Promise<{ tokenAddresses: HexAddress[]; failed: HexAddress[] }> => {
    const [transferTokens, assetTokens] = await Promise.all([
      Models.Transaction.distinct('tokenAddress', { daoAddress: address, network, type: ITransactionType.erc20 }),
      Models.Asset.distinct('tokenAddress', { daoAddress: address, network }),
    ])

    const knownTokenAddresses: HexAddress[] = [...new Set([...transferTokens, ...assetTokens])].filter(
      tokenAddress => tokenAddress && tokenAddress !== utils.zeroAddress,
    )
    const nativeAliasAddresses = knownTokenAddresses.filter(tokenAddress =>
      TokenUtils.isNativeTokenAlias(tokenAddress, network),
    )
    const tokenAddresses = knownTokenAddresses.filter(
      tokenAddress => !TokenUtils.isNativeTokenAlias(tokenAddress, network),
    )

    const [tokenResults] = await Promise.all([
      utils.processParallel(
        tokenAddresses,
        async (tokenAddress: HexAddress) => ({
          tokenAddress,
          synced: await DaoAssets.syncToken({ daoAddress: address, tokenAddress, network, skipMetrics: true }),
        }),
        { concurrency: 5 },
      ),
      utils.processParallel(
        nativeAliasAddresses,
        (tokenAddress: HexAddress) =>
          DaoAssets._applyTokenBalance({ daoAddress: address, tokenAddress, network, amount: '0', token: null }),
        { concurrency: 5 },
      ),
    ])
    const nativeSynced = await DaoAssets.syncNative({ daoAddress: address, network, skipMetrics: true })

    const failed = tokenResults.filter(result => !result.synced).map(result => result.tokenAddress)
    if (!nativeSynced) failed.push(utils.zeroAddress)
    return { tokenAddresses, failed }
  },
}
