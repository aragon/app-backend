import config from '@config'
import { Models } from '@dbModels'
import logger from '@logger'
import BottleneckModule from '@modules/bottleneck'
import ValuationModule from '@modules/valuation'
import { ValuationProviderError } from '@modules/valuation/provider'
import ZerionProvider from '@modules/valuation/providers/zerion'
import { NetworksEnum } from '@types'
import Bottleneck from 'bottleneck'
import { expect } from 'chai'
import { getAddress } from 'ethers'
import * as sinon from 'sinon'
import { type SinonSandbox } from 'sinon'

const SAFE_A = '0xd84C233A7D1578021d21E39785439bEdDB165F3D'
// The module checksums the addresses it reads, so stubs must be keyed by the checksummed form.
const SAFE_B = getAddress('0x0000000000000000000000000000000000000b0b')
const CALLER = '203.0.113.7'
const TVL = { usd: '1000.00', asOf: '2026-12-11T10:00:00.000Z' }

describe('Module: valuation', () => {
  let sandbox: SinonSandbox
  let getTotalUsd: sinon.SinonStub
  let consumeBudget: sinon.SinonStub
  let refundBudget: sinon.SinonStub
  let read: sinon.SinonStub
  let write: sinon.SinonStub

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    sandbox.stub(logger, 'warn')
    sandbox.stub(logger, 'error')
    sandbox.stub(config.VALUATION, 'PROVIDER').value('zerion')
    sandbox.stub(ZerionProvider, 'isConfigured').returns(true)
    getTotalUsd = sandbox.stub(ZerionProvider, 'getTotalUsd').resolves(1234.5)
    consumeBudget = sandbox.stub(Models.SafeCache, 'consumeBudget').resolves(true)
    refundBudget = sandbox.stub(Models.SafeCache, 'refundBudget').resolves()
    read = sandbox.stub(Models.SafeCache, 'read').resolves(null)
    write = sandbox.stub(Models.SafeCache, 'write').resolves()
    sandbox.stub(BottleneckModule, 'getValuationLimiter').returns({ schedule: (fn: () => unknown) => fn() } as never)
  })

  afterEach(() => sandbox.restore())

  it('reads the wallet once per address and reports it for every network the address is on', async () => {
    const result = await ValuationModule.resolve(
      [
        { network: NetworksEnum.ethereumMainnet, address: SAFE_A as never },
        { network: NetworksEnum.baseMainnet, address: SAFE_A as never },
      ],
      CALLER,
    )

    expect(getTotalUsd.calledOnce).to.equal(true)
    expect(result.map(({ network, status, tvl }) => ({ network, status, usd: tvl?.usd }))).to.deep.equal([
      { network: NetworksEnum.ethereumMainnet, status: 'available', usd: '1234.50' },
      { network: NetworksEnum.baseMainnet, status: 'available', usd: '1234.50' },
    ])
  })

  it('answers a testnet account unsupported without a provider call or a charge', async () => {
    const result = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumSepolia, address: SAFE_A as never }],
      CALLER,
    )

    expect(result).to.deep.equal([{ network: NetworksEnum.ethereumSepolia, address: SAFE_A, status: 'unsupported' }])
    expect(getTotalUsd.called).to.equal(false)
    expect(consumeBudget.called).to.equal(false)
  })

  it('serves a fresh cached value without a call or a charge', async () => {
    read.resolves({ result: TVL, fresh: true })

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never }],
      CALLER,
    )

    expect(account.tvl).to.deep.equal(TVL)
    expect(getTotalUsd.called).to.equal(false)
    expect(consumeBudget.called).to.equal(false)
  })

  it('caches a fresh read under a key that names the provider', async () => {
    await ValuationModule.resolve([{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never }], CALLER)

    const [id, value, , ttl, stale] = write.firstCall.args
    expect(id).to.equal(`valuation|v1|zerion|${SAFE_A.toLowerCase()}`)
    expect(value.usd).to.equal('1234.50')
    expect([ttl, stale]).to.deep.equal([config.VALUATION.CACHE_TTL, config.VALUATION.STALE_WINDOW])
  })

  it('serves the stale value when the provider fails', async () => {
    read.resolves({ result: TVL, fresh: false })
    getTotalUsd.rejects(new ValuationProviderError('unavailable', 'down'))

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never }],
      CALLER,
    )

    expect(account.status).to.equal('available')
    expect(account.tvl).to.deep.equal(TVL)
  })

  it('reports a failed account without failing the others', async () => {
    getTotalUsd.withArgs(SAFE_A).rejects(new ValuationProviderError('rate-limited', 'slow down', 42))
    getTotalUsd.withArgs(SAFE_B).resolves(5)

    const result = await ValuationModule.resolve(
      [
        { network: NetworksEnum.ethereumMainnet, address: SAFE_A as never },
        { network: NetworksEnum.ethereumMainnet, address: SAFE_B as never },
      ],
      CALLER,
    )

    expect(result[0]).to.deep.include({ status: 'unavailable', error: { code: 'rate-limited', retryAfter: 42 } })
    expect(result[1]).to.deep.include({ status: 'available' })
  })

  it('refuses a read once the caller or the global hourly budget is spent, with no provider call', async () => {
    consumeBudget.onFirstCall().resolves(false)

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never }],
      CALLER,
    )

    expect(account.error?.code).to.equal('budget-exhausted')
    expect(account.error?.retryAfter).to.be.greaterThan(0)
    expect(getTotalUsd.called).to.equal(false)
    expect(consumeBudget.firstCall.args[0]).to.match(new RegExp(`^valuation\\|budget\\|caller\\|${CALLER}\\|`))
    expect(consumeBudget.firstCall.args[1]).to.equal(config.VALUATION.BUDGET_PER_CALLER_PER_HOUR)
  })

  it('hands the budget back when the limiter rejects the call', async () => {
    ;(BottleneckModule.getValuationLimiter as sinon.SinonStub).returns({
      schedule: () => Promise.reject(new Bottleneck.BottleneckError('This job has been dropped')),
    })

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never }],
      CALLER,
    )

    expect(account.error?.code).to.equal('rate-limited')
    expect(refundBudget.callCount).to.equal(2)
  })

  it('reports not-configured without touching the cache or the budget', async () => {
    ;(ZerionProvider.isConfigured as sinon.SinonStub).returns(false)

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never }],
      CALLER,
    )

    expect(account.error?.code).to.equal('not-configured')
    expect(read.called).to.equal(false)
    expect(consumeBudget.called).to.equal(false)
  })

  it('reports an unknown configured provider as not configured', async () => {
    sandbox.restore()
    sandbox.stub(logger, 'error')
    sandbox.stub(config.VALUATION, 'PROVIDER').value('nope')

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never }],
      CALLER,
    )

    expect(account.error?.code).to.equal('not-configured')
  })
})
