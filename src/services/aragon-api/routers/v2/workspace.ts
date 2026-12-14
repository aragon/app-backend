import WorkspaceController from '@api/controllers/workspace'
import WorkspaceSchema from '@api/routers/schema/workspace'
import ClientIpHelper, { UNKNOWN_CALLER } from '@helpers/clientIp'
import ValidationSchema from '@helpers/validationSchema'
import Router, { type RouterContext } from '@koa/router'
import logger from '@logger'
import Joi from 'joi'

const llo = logger.logMeta.bind(null, { service: 'api:workspace' })

async function readRequest(ctx: RouterContext, schema: Joi.ObjectSchema) {
  await ValidationSchema.validateParams(Joi.object().max(0), ctx.query)
  const result = await ValidationSchema.validateRoute(ctx, {
    params: { request: ctx.request.body },
    schemas: { params: Joi.object({ request: schema.required() }) },
  })
  // POST responses depend on the account list in the body, not just the URL.
  ctx.set('Cache-Control', 'no-store')
  return result.params.request
}

const WorkspaceRouter = {
  async getSuggestions(ctx: RouterContext) {
    const { address } = await ValidationSchema.validateParams(WorkspaceSchema.suggestionAddress, ctx.params)
    const pagination = await ValidationSchema.validateParams(WorkspaceSchema.suggestionPagination, ctx.query)
    ctx.body = await WorkspaceController.getSuggestions(address, pagination)
  },

  async getAccounts(ctx: RouterContext) {
    ctx.body = await WorkspaceController.getAccounts(await readRequest(ctx, WorkspaceSchema.accounts))
  },

  async getValuations(ctx: RouterContext) {
    const request = await readRequest(ctx, WorkspaceSchema.valuations)
    const caller = ClientIpHelper.callerKey(ctx.request.headers)
    if (caller === UNKNOWN_CALLER) {
      // Every such request shares one caller limit: check what strips the client IP on the way, as for `/track`.
      logger.warn(
        'Workspace valuations request without a readable client IP',
        llo({
          vercelForwardedFor: ctx.request.headers['x-vercel-forwarded-for'] != null,
          forwardedFor: ctx.request.headers['x-forwarded-for'] != null,
          userAgent: ctx.request.get('user-agent') || null,
        }),
      )
    }
    ctx.body = await WorkspaceController.getValuations(request, caller)
  },

  async getGovernances(ctx: RouterContext) {
    ctx.body = await WorkspaceController.getGovernances(await readRequest(ctx, WorkspaceSchema.governances))
  },

  async getAssets(ctx: RouterContext) {
    ctx.body = await WorkspaceController.getAssets(await readRequest(ctx, WorkspaceSchema.assets))
  },

  async getTransactions(ctx: RouterContext) {
    ctx.body = await WorkspaceController.getTransactions(await readRequest(ctx, WorkspaceSchema.transactions))
  },

  async getProposals(ctx: RouterContext) {
    ctx.body = await WorkspaceController.getProposals(await readRequest(ctx, WorkspaceSchema.proposals))
  },

  async getMembers(ctx: RouterContext) {
    ctx.body = await WorkspaceController.getMembers(await readRequest(ctx, WorkspaceSchema.members))
  },

  async getTodo(ctx: RouterContext) {
    ctx.body = await WorkspaceController.getTodo(await readRequest(ctx, WorkspaceSchema.todo))
  },

  async track(ctx: RouterContext) {
    const request = await readRequest(ctx, WorkspaceSchema.track)
    const caller = ClientIpHelper.callerKey(ctx.request.headers)
    if (caller === UNKNOWN_CALLER) {
      // The app's proxy always forwards the client IP, so this should not happen outside local runs. If it
      // does, every such request shares one registration limit: check what strips the headers on the way.
      logger.warn(
        'Workspace track request without a readable client IP',
        llo({
          vercelForwardedFor: ctx.request.headers['x-vercel-forwarded-for'] != null,
          forwardedFor: ctx.request.headers['x-forwarded-for'] != null,
          userAgent: ctx.request.get('user-agent') || null,
        }),
      )
    }
    ctx.body = await WorkspaceController.track(request, caller)
  },

  router(): Router {
    const router = new Router()
    router.get('/suggestions/:address', WorkspaceRouter.getSuggestions)
    router.post('/query/accounts', WorkspaceRouter.getAccounts)
    router.post('/query/governances', WorkspaceRouter.getGovernances)
    router.post('/query/assets', WorkspaceRouter.getAssets)
    router.post('/query/transactions', WorkspaceRouter.getTransactions)
    router.post('/query/proposals', WorkspaceRouter.getProposals)
    router.post('/query/members', WorkspaceRouter.getMembers)
    router.post('/query/todo', WorkspaceRouter.getTodo)

    /**
     * @api {post} /workspaces/query/valuations Value of the wallet behind each account, on its network
     * @apiName WorkspaceValuations
     * @apiGroup Workspace
     * @apiDescription Max 50 accounts, DAOs and Safes alike, indexed or not. The value is what the account's address
     * holds on the account's own network (DeFi positions included), so the same address on two networks has two
     * values. One entry per account, with `status`: `available` (with `tvl: { usd, asOf }`, `asOf` can be up to a day
     * old; `0.00` when the address holds nothing there), `unsupported` (a testnet; no provider call is made) or `unavailable` (with `error.code` and, when known, `error.retryAfter` in seconds: ask again later).
     * A failed account never fails the request. Match entries by network and address: the list is de-duplicated
     * and the addresses are checksummed.
     */
    router.post('/query/valuations', WorkspaceRouter.getValuations)

    /**
     * @api {post} /workspaces/track Register the Safes of a workspace for tracking
     * @apiName WorkspaceTrack
     * @apiGroup Workspace
     * @apiDescription Idempotent. Called when a workspace is opened, with its accounts. Each Safe not yet
     * tracked is checked onchain and registered, which queues its first sync: owners, Safe
     * transactions, transfers and assets. One status per account, in request order: `dao`, `tracked`,
     * `registered`, `deferred` (the hourly cap, or this caller's hourly limit, is reached - ask again after
     * `retryAfter` seconds; answered before the Safe check, so an address that is not a Safe gets it too
     * while the cap is spent),
     * `unsupported` (not a Safe, a chain with no Safe service, or a Safe an admin removed) or
     * `unavailable` (the check or the queue failed - ask again on the next open).
     *
     * Registration is not instant: assets coverage stays `unverified` until the first transfer crawl
     * reaches the chain head, and transactions coverage until the history backfill completes too. A
     * DAO's Safe keeps its pending queue's status meanwhile, with `stale: true`.
     */
    router.post('/track', WorkspaceRouter.track)
    return router
  },
}

export default WorkspaceRouter
