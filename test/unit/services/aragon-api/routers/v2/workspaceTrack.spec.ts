import MainRouter from '@api/routers'
import ErrorMiddleware from '@middlewares/error'
import SafeRegistrationModule from '@modules/safe/safeRegistration'
import { ISafeRegistrationStatus, NetworksEnum } from '@types'
import { expect } from 'chai'
import Koa from 'koa'
import bodyParser from 'koa-bodyparser'
import * as sinon from 'sinon'
import supertest from 'supertest'

const NETWORK = NetworksEnum.ethereumSepolia
const SAFE = '0xd84C233A7D1578021d21E39785439bEdDB165F3D'

function request() {
  const app = new Koa()
  app.use(ErrorMiddleware()).use(bodyParser()).use(MainRouter.router().routes())
  return supertest(app.callback())
}

const address = (index: number) => `0x${index.toString(16).padStart(40, '0')}`

describe('Workspace track route', () => {
  let ensure: sinon.SinonStub

  beforeEach(() => {
    ensure = sinon
      .stub(SafeRegistrationModule, 'ensure')
      .callsFake(async accounts =>
        accounts.map(account => ({ ...account, status: ISafeRegistrationStatus.registered })),
      )
  })

  afterEach(() => sinon.restore())

  it('registers the accounts and answers one result each, uncached', async () => {
    const response = await request()
      .post('/v2/workspaces/track')
      .send({ accounts: [{ network: NETWORK, address: SAFE }] })

    expect(response.status).to.equal(200)
    expect(response.headers['cache-control']).to.equal('no-store')
    expect(response.body).to.deep.equal({
      data: [{ network: NETWORK, address: SAFE, status: ISafeRegistrationStatus.registered }],
    })
  })

  it('checksums and de-duplicates the accounts before registering, keeping the first position', async () => {
    const response = await request()
      .post('/v2/workspaces/track')
      .send({
        accounts: [
          { network: NETWORK, address: SAFE.toLowerCase() },
          { network: NetworksEnum.ethereumMainnet, address: SAFE },
          { network: NETWORK, address: SAFE },
        ],
      })

    expect(response.status).to.equal(200)
    expect(ensure.calledOnce).to.be.true
    expect(ensure.firstCall.args[0]).to.deep.equal([
      { network: NETWORK, address: SAFE },
      { network: NetworksEnum.ethereumMainnet, address: SAFE },
    ])
  })

  it('accepts 100 accounts', async () => {
    const accounts = Array.from({ length: 100 }, (_, index) => ({ network: NETWORK, address: address(index + 1) }))

    const response = await request().post('/v2/workspaces/track').send({ accounts })

    expect(response.status).to.equal(200)
    expect(ensure.firstCall.args[0]).to.have.length(100)
  })

  it('rejects a malformed request before registering anything', async () => {
    const valid = { network: NETWORK, address: SAFE }
    for (const body of [
      {},
      { accounts: [{}] },
      { accounts: [{ network: NETWORK }] },
      { accounts: [{ address: SAFE }] },
      { accounts: [{ network: 'not-a-network', address: SAFE }] },
      { accounts: [{ network: NETWORK, address: 'bad' }] },
      { accounts: Array.from({ length: 101 }, (_, index) => ({ network: NETWORK, address: address(index + 1) })) },
      { accounts: [valid], extra: true },
    ]) {
      const response = await request().post('/v2/workspaces/track').send(body)
      expect(response.status, JSON.stringify(body).slice(0, 80)).to.equal(400)
    }

    const query = await request()
      .post('/v2/workspaces/track?foo=bar')
      .send({ accounts: [valid] })
    expect(query.status).to.equal(400)

    expect(ensure.notCalled).to.be.true
  })
})
