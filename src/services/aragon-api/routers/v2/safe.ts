import SafeController from '@api/controllers/safe'
import SafeSchema from '@api/routers/schema/safe'
import { SAFE_CACHE_CONTROL_HEADERS, SAFE_HISTORY_CACHE_CONTROL_HEADERS, SAFE_NO_CACHE_CONTROL_HEADERS } from '@config'
import ClientIpHelper from '@helpers/clientIp'
import ValidationSchema from '@helpers/validationSchema'
import Router, { type RouterContext } from '@koa/router'
import { type HexAddress, type ISafeTransactionState, type NetworksEnum } from '@types'
import { getAddress } from 'ethers'

/**
 * Reads for a Safe used as a governance body.
 *
 * An error answer must never be cached, so `no-store` is set first and only a served body earns the
 * cache header.
 * SafeReadError uses the shared error envelope from the error middleware.
 */
async function serve(ctx: RouterContext, cacheControl: string, handler: () => Promise<unknown>) {
  ctx.set('Cache-Control', SAFE_NO_CACHE_CONTROL_HEADERS)
  ctx.body = await handler()
  ctx.set('Cache-Control', cacheControl)
}

/**
 * Addresses are checksummed on entry and the checksummed form is what reaches the cache key and the
 * upstream call. Both sides need this: the transaction service answers 422 for any other form, and
 * this repo's own `sppBodyCondition` hands back *lowercased* Safe addresses.
 */
async function safeParams(ctx: RouterContext) {
  const result = await ValidationSchema.validateRoute(ctx, {
    params: {
      network: ctx.params.network as NetworksEnum,
      address: ctx.params.address as string,
    },
    schemas: { params: SafeSchema.safeAddress },
  })

  return { network: result.params.network as NetworksEnum, address: getAddress(result.params.address as string) }
}

async function safeTransactionParams(ctx: RouterContext) {
  const result = await ValidationSchema.validateRoute(ctx, {
    params: {
      network: ctx.params.network as NetworksEnum,
      address: ctx.params.address as string,
      safeTxHash: ctx.params.safeTxHash as string,
    },
    schemas: { params: SafeSchema.transaction },
  })

  return {
    network: result.params.network as NetworksEnum,
    address: getAddress(result.params.address as string) as HexAddress,
    safeTxHash: result.params.safeTxHash as string,
  }
}

const SafeRouter = {
  async getInfo(ctx: RouterContext) {
    const { network, address } = await safeParams(ctx)

    await serve(ctx, SAFE_CACHE_CONTROL_HEADERS, () => SafeController.getInfo(network, address))
  },

  async getQueue(ctx: RouterContext) {
    const result = await ValidationSchema.validateRoute(ctx, {
      params: {
        network: ctx.params.network as NetworksEnum,
        address: ctx.params.address as string,
      },
      extraParams: {
        limit: ctx.query.limit,
        offset: ctx.query.offset,
      },
      schemas: { params: SafeSchema.safeAddress, extra: SafeSchema.queuePagination },
    })

    const network = result.params.network as NetworksEnum
    const address = getAddress(result.params.address as string)
    const { limit, offset } = result.extraParams as { limit: number; offset: number }

    await serve(ctx, SAFE_CACHE_CONTROL_HEADERS, () => SafeController.getQueue(network, address, limit, offset))
  },

  async getHistory(ctx: RouterContext) {
    const result = await ValidationSchema.validateRoute(ctx, {
      params: {
        network: ctx.params.network as NetworksEnum,
        address: ctx.params.address as string,
      },
      extraParams: {
        limit: ctx.query.limit,
        offset: ctx.query.offset,
        to: ctx.query.to,
        nonce__gte: ctx.query.nonce__gte,
        nonce__lte: ctx.query.nonce__lte,
      },
      schemas: { params: SafeSchema.safeAddress, extra: SafeSchema.historyQuery },
    })

    const network = result.params.network as NetworksEnum
    const address = getAddress(result.params.address as string)
    const extra = result.extraParams as {
      limit: number
      offset: number
      to?: string
      nonce__gte?: string
      nonce__lte?: string
    }

    await serve(ctx, SAFE_HISTORY_CACHE_CONTROL_HEADERS, () =>
      SafeController.getHistory(network, address, {
        limit: extra.limit,
        offset: extra.offset,
        // Checksummed here for the same reason as the Safe address: the upstream answers 422 for any
        // other form, and the value lands in a cache key where casing must not fork the entry.
        to: extra.to == null ? undefined : getAddress(extra.to),
        nonceGte: extra.nonce__gte,
        nonceLte: extra.nonce__lte,
      }),
    )
  },

  async getStoredTransactions(ctx: RouterContext) {
    const result = await ValidationSchema.validateRoute(ctx, {
      params: {
        network: ctx.params.network as NetworksEnum,
        address: ctx.params.address as string,
      },
      extraParams: {
        limit: ctx.query.limit,
        offset: ctx.query.offset,
        state: ctx.query.state,
        to: ctx.query.to,
      },
      schemas: { params: SafeSchema.safeAddress, extra: SafeSchema.storedTransactions },
    })

    const network = result.params.network as NetworksEnum
    const address = getAddress(result.params.address as string) as HexAddress
    const extra = result.extraParams as {
      limit: number
      offset: number
      state?: ISafeTransactionState
      to?: string
    }

    await serve(ctx, SAFE_CACHE_CONTROL_HEADERS, () =>
      SafeController.getTransactions(network, address, {
        limit: extra.limit,
        offset: extra.offset,
        state: extra.state,
        // Checksummed to match what `targets` stores; a lowercase address would match nothing.
        to: extra.to == null ? undefined : (getAddress(extra.to) as HexAddress),
      }),
    )
  },

  async getTransactionActions(ctx: RouterContext) {
    const { network, address, safeTxHash } = await safeTransactionParams(ctx)
    await serve(ctx, SAFE_CACHE_CONTROL_HEADERS, () =>
      SafeController.getTransactionActions(network, address, safeTxHash),
    )
  },

  async syncTransaction(ctx: RouterContext) {
    ctx.set('Cache-Control', SAFE_NO_CACHE_CONTROL_HEADERS)
    const { network, address, safeTxHash } = await safeTransactionParams(ctx)
    await SafeController.syncTransaction(network, address, safeTxHash, ClientIpHelper.callerKey(ctx.request.headers))
    ctx.status = 204
  },

  async getNextNonce(ctx: RouterContext) {
    const { network, address } = await safeParams(ctx)

    // Uncached everywhere, not only in Mongo. The nonce is bound into the EIP-712 `safeTxHash`, so a
    // value served from any cache - ours, a CDN's, the browser's - can allocate a colliding nonce.
    await serve(ctx, SAFE_NO_CACHE_CONTROL_HEADERS, () => SafeController.getNextNonce(network, address))
  },

  router(): Router {
    const router = new Router()

    /**
     * @api {get} /safe/:network/:address/info Get Safe info
     * @apiName SafeInfo
     * @apiGroup Safe
     * @apiDescription Owners, threshold, version, onchain nonce, modules and guard of a Safe, read
     * from chain. Never touches the Safe transaction service.
     *
     * @apiSampleRequest /safe/:network/:address/info
     */
    router.get('/:network/:address/info', SafeRouter.getInfo)

    /**
     * @api {get} /safe/:network/:address/queue Get Safe queue
     * @apiName SafeQueue
     * @apiGroup Safe
     * @apiDescription Unexecuted transactions of a Safe, from the Safe transaction service through a
     * shared cache. Not filtered by nonce - the client derives liveness from the nonce it holds.
     *
     * @apiSampleRequest /safe/:network/:address/queue
     */
    router.get('/:network/:address/queue', SafeRouter.getQueue)

    /**
     * @api {get} /safe/:network/:address/history Get executed Safe transactions
     * @apiName SafeHistory
     * @apiGroup Safe
     * @apiDescription Executed transactions of a Safe, highest nonce first, from the Safe transaction
     * service through a shared cache. Carries the confirmations collected, the nonce consumed and
     * the onchain `transactionHash` - none of which the queue retains once a transaction executes.
     * Optional `to`, `nonce__gte`, `nonce__lte`, `limit` and `offset` narrow the scan.
     *
     * @apiSampleRequest /safe/:network/:address/history
     */
    router.get('/:network/:address/history', SafeRouter.getHistory)

    /**
     * @api {get} /safe/:network/:address/next-nonce Get next free Safe nonce
     * @apiName SafeNextNonce
     * @apiGroup Safe
     * @apiDescription The nonce a new Safe transaction must occupy. Both inputs are read fresh and
     * this endpoint never consults a cache.
     *
     * @apiSampleRequest /safe/:network/:address/next-nonce
     */
    router.get('/:network/:address/next-nonce', SafeRouter.getNextNonce)

    /**
     * @api {get} /safe/:network/:address/transactions Get stored Safe transactions
     * @apiName SafeStoredTransactions
     * @apiGroup Safe
     * @apiDescription Safe transactions this backend already holds, newest first, for a Safe it
     * tracks. Answered from the database alone - no Safe transaction service call and no budget.
     * Optional `state` (live, superseded, executed) and `to` narrow it; `to` matches every address
     * the transaction calls, so a batched transaction is found by what is inside it.
     *
     * A Safe this backend does not track is 404. Its queue and history are still served live by
     * `/queue` and `/history`.
     *
     * `meta.partial` is true when the Safe holds more pending transactions than one pull returns;
     * `meta.stale` is set too. `meta.fetchedAt` is null until the first pull.
     *
     * @apiSampleRequest /safe/:network/:address/transactions
     */
    router.get('/:network/:address/transactions', SafeRouter.getStoredTransactions)

    /**
     * @api {get} /safe/:network/:address/transactions/:safeTxHash/actions Get decoded Safe actions
     * @apiName SafeTransactionActions
     * @apiGroup Safe
     * @apiDescription The readable actions of one stored Safe transaction, next to the raw ones, in
     * the shape `/proposals/:id/actions` answers. A batched transaction reads as one action per
     * inner call. Stored transactions only: a Safe this backend does not track is 404.
     *
     * @apiSampleRequest /safe/:network/:address/transactions/:safeTxHash/actions
     */
    router.get('/:network/:address/transactions/:safeTxHash/actions', SafeRouter.getTransactionActions)

    /**
     * @api {post} /safe/:network/:address/transactions/:safeTxHash/sync Sync one Safe transaction
     * @apiName SafeSyncTransaction
     * @apiGroup Safe
     * @apiDescription Fetches one transaction by hash from Safe for a tracked account, and stores it before returning 204.
     */
    router.post('/:network/:address/transactions/:safeTxHash/sync', SafeRouter.syncTransaction)

    return router
  },
}

export default SafeRouter
