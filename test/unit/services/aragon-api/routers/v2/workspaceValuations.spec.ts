import WorkspaceController from '@api/controllers/workspace'
import MainRouter from '@api/routers'
import { UNKNOWN_CALLER } from '@helpers/clientIp'
import logger from '@logger'
import ErrorMiddleware from '@middlewares/error'
import ValuationModule from '@modules/valuation'
import type { IWorkspaceAccountRef } from '@src/types/workspace'
import { NetworksEnum } from '@types'
import { expect } from 'chai'
import Koa from 'koa'
import bodyParser from 'koa-bodyparser'
import * as sinon from 'sinon'
import supertest from 'supertest'

const NETWORK = NetworksEnum.ethereumMainnet
const SAFE = '0xd84C233A7D1578021d21E39785439bEdDB165F3D'
const TVL = { usd: '1234.50', asOf: '2026-12-11T10:00:00.000Z' }

function request() {
  const app = new Koa()
  app.use(ErrorMiddleware()).use(bodyParser()).use(MainRouter.router().routes())
  return supertest(app.callback())
}

const address = (index: number) => `0x${index.toString(16).padStart(40, '0')}`

describe('Workspace valuations route', () => {
  let resolve: sinon.SinonStub
  let getAccounts: sinon.SinonStub

  beforeEach(() => {
    getAccounts = sinon.stub(WorkspaceController, 'getAccounts').callsFake(async ({ accounts }) => ({
      data: accounts.map((account: IWorkspaceAccountRef) => ({
        ...account,
        type: 'safe' as const,
        status: 'available' as const,
        indexed: false,
      })),
    }))
    resolve = sinon
      .stub(ValuationModule, 'resolve')
      .callsFake(async accounts =>
        accounts.map(({ network, address }) => ({ network, address, status: 'available' as const, tvl: TVL })),
      )
  })

  afterEach(() => sinon.restore())

  it('answers one valuation per account, wrapped in data', async () => {
    const response = await request()
      .post('/v2/workspaces/query/valuations')
      .send({ accounts: [{ network: NETWORK, address: SAFE }] })

    expect(response.status).to.equal(200)
    expect(response.body).to.deep.equal({ data: [{ network: NETWORK, address: SAFE, status: 'available', tvl: TVL }] })
  })

  it('values the accounts as getAccounts resolves them', async () => {
    const accounts = [{ network: NETWORK, address: SAFE }]

    await request().post('/v2/workspaces/query/valuations').send({ accounts })

    expect(getAccounts.firstCall.args[0]).to.deep.equal({ accounts })
    expect(resolve.firstCall.args[0]).to.deep.equal((await getAccounts.firstCall.returnValue).data)
    expect(resolve.firstCall.args[1]).to.be.a('string')
  })

  it('checksums the addresses at validation, before the module reads the accounts', async () => {
    const accounts = [
      { network: NETWORK, address: SAFE.toLowerCase() },
      { network: NetworksEnum.baseMainnet, address: SAFE },
    ]

    await request().post('/v2/workspaces/query/valuations').send({ accounts })

    expect(getAccounts.firstCall.args[0].accounts).to.deep.equal([
      { network: NETWORK, address: SAFE },
      { network: NetworksEnum.baseMainnet, address: SAFE },
    ])
  })

  it('charges the reads to the client IP the app forwards', async () => {
    const body = { accounts: [{ network: NETWORK, address: SAFE }] }

    await request()
      .post('/v2/workspaces/query/valuations')
      .set('x-vercel-forwarded-for', '203.0.113.7')
      .set('x-forwarded-for', '198.51.100.9, 10.0.0.1')
      .send(body)
    await request().post('/v2/workspaces/query/valuations').set('x-forwarded-for', '198.51.100.9, 10.0.0.1').send(body)
    await request().post('/v2/workspaces/query/valuations').send(body)

    expect(resolve.getCalls().map(call => call.args[1])).to.deep.equal(['203.0.113.7', '198.51.100.9', UNKNOWN_CALLER])
  })

  it('warns when a request has no readable client IP, and only then', async () => {
    const warn = sinon.stub(logger, 'warn') as unknown as sinon.SinonStub
    const body = { accounts: [{ network: NETWORK, address: SAFE }] }

    await request().post('/v2/workspaces/query/valuations').set('x-forwarded-for', '198.51.100.9').send(body)
    expect(warn.notCalled).to.be.true

    await request().post('/v2/workspaces/query/valuations').set('x-forwarded-for', 'garbage').send(body)
    expect(warn.calledOnce).to.be.true
  })

  it('accepts 50 accounts and rejects 51, the most a request may value', async () => {
    const accounts = (length: number) =>
      Array.from({ length }, (_, index) => ({ network: NETWORK, address: address(index + 1) }))

    const accepted = await request()
      .post('/v2/workspaces/query/valuations')
      .send({ accounts: accounts(50) })
    expect(accepted.status).to.equal(200)
    expect(resolve.firstCall.args[0]).to.have.length(50)

    const rejected = await request()
      .post('/v2/workspaces/query/valuations')
      .send({ accounts: accounts(51) })
    expect(rejected.status).to.equal(400)
    expect(resolve.calledOnce).to.be.true
  })

  it('rejects a malformed request before reading any value', async () => {
    const valid = { network: NETWORK, address: SAFE }
    for (const body of [
      {},
      { accounts: [{}] },
      { accounts: [{ network: NETWORK }] },
      { accounts: [{ address: SAFE }] },
      { accounts: [{ network: 'not-a-network', address: SAFE }] },
      { accounts: [{ network: NETWORK, address: 'bad' }] },
      { accounts: [valid], extra: true },
    ]) {
      const response = await request().post('/v2/workspaces/query/valuations').send(body)
      expect(response.status, JSON.stringify(body).slice(0, 80)).to.equal(400)
    }

    const query = await request()
      .post('/v2/workspaces/query/valuations?foo=bar')
      .send({ accounts: [valid] })
    expect(query.status).to.equal(400)

    expect(getAccounts.notCalled).to.be.true
    expect(resolve.notCalled).to.be.true
  })
})
