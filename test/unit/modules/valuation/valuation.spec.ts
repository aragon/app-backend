import config from '@config'
import { Models } from '@dbModels'
import logger from '@logger'
import BottleneckModule from '@modules/bottleneck'
import ValuationModule from '@modules/valuation'
import ValuationMetrics from '@modules/valuation/metrics'
import { ValuationProviderError } from '@modules/valuation/provider'
import DeBankProvider from '@modules/valuation/providers/debank'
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
const AS_OF = '2026-12-11T10:00:00.000Z'
// Value per EVM chain id: 1 is Ethereum, 8453 is Base.
// How `WorkspaceController.getAccounts` resolves a Safe; the module values only DAOs and Safes.
const RESOLVED_SAFE = { type: 'safe', status: 'available', indexed: false } as const
const BALANCES = { usdByChainId: { 1: 1000, 8453: 10 }, asOf: AS_OF }

describe('Module: valuation', () => {
  let sandbox: SinonSandbox
  let getUsdByChain: sinon.SinonStub
  let consumeBudget: sinon.SinonStub
  let refundBudget: sinon.SinonStub
  let read: sinon.SinonStub
  let write: sinon.SinonStub
  let warn: sinon.SinonStub
  let refused: sinon.SinonSpy
  let calls: sinon.SinonSpy

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    warn = sandbox.stub(logger, 'warn') as unknown as sinon.SinonStub
    refused = sandbox.spy(ValuationMetrics.refused, 'inc')
    calls = sandbox.spy(ValuationMetrics.calls, 'inc')
    sandbox.stub(logger, 'error')
    sandbox.stub(DeBankProvider, 'isConfigured').returns(true)
    getUsdByChain = sandbox.stub(DeBankProvider, 'getUsdByChain').resolves({ 1: 1234.5, 8453: 10 })
    consumeBudget = sandbox.stub(Models.SafeCache, 'consumeBudget').resolves(true)
    refundBudget = sandbox.stub(Models.SafeCache, 'refundBudget').resolves()
    read = sandbox.stub(Models.SafeCache, 'read').resolves(null)
    write = sandbox.stub(Models.SafeCache, 'write').resolves()
    sandbox.stub(BottleneckModule, 'getValuationLimiter').returns({ schedule: (fn: () => unknown) => fn() } as never)
  })

  afterEach(() => sandbox.restore())

  it('reads the wallet once per address and reports the value of each network the address is on', async () => {
    const result = await ValuationModule.resolve(
      [
        { network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE },
        { network: NetworksEnum.baseMainnet, address: SAFE_A as never, ...RESOLVED_SAFE },
      ],
      CALLER,
    )

    expect(getUsdByChain.calledOnce).to.equal(true)
    expect(result.map(({ network, status, tvl }) => ({ network, status, usd: tvl?.usd }))).to.deep.equal([
      { network: NetworksEnum.ethereumMainnet, status: 'available', usd: '1234.50' },
      { network: NetworksEnum.baseMainnet, status: 'available', usd: '10.00' },
    ])
  })

  it('reports zero for a network where the address holds nothing', async () => {
    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.arbitrumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE }],
      CALLER,
    )

    expect(account.status).to.equal('available')
    expect(account.tvl?.usd).to.equal('0.00')
  })

  it('answers a testnet account unsupported without a provider call or a charge', async () => {
    const result = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumSepolia, address: SAFE_A as never, ...RESOLVED_SAFE }],
      CALLER,
    )

    expect(result).to.deep.equal([{ network: NetworksEnum.ethereumSepolia, address: SAFE_A, status: 'unsupported' }])
    expect(getUsdByChain.called).to.equal(false)
    expect(consumeBudget.called).to.equal(false)
  })

  it('answers an account resolved as neither a DAO nor a Safe as resolved, without a call or a charge', async () => {
    const result = await ValuationModule.resolve(
      [
        {
          network: NetworksEnum.ethereumMainnet,
          address: SAFE_A as never,
          type: 'unknown',
          status: 'unsupported',
          indexed: false,
          error: { code: 'not-found', retryAfter: undefined },
        },
        {
          network: NetworksEnum.baseMainnet,
          address: SAFE_A as never,
          type: 'unknown',
          status: 'unavailable',
          indexed: false,
          error: { code: 'connection-error', retryAfter: 30 },
        },
        {
          network: NetworksEnum.ethereumMainnet,
          address: SAFE_B as never,
          type: 'dao',
          status: 'available',
          indexed: true,
        },
      ],
      CALLER,
    )

    expect(getUsdByChain.calledOnceWith(SAFE_B)).to.equal(true)
    // The one read takes a slot of the caller budget and one of the global budget.
    expect(consumeBudget.callCount).to.equal(2)
    expect(result.slice(0, 2)).to.deep.equal([
      { network: NetworksEnum.ethereumMainnet, address: SAFE_A, status: 'unsupported', error: { code: 'not-found' } },
      {
        network: NetworksEnum.baseMainnet,
        address: SAFE_A,
        status: 'unavailable',
        error: { code: 'connection-error', retryAfter: 30 },
      },
    ])
    expect(result[2]).to.include({ address: SAFE_B, status: 'available' })
  })

  it('serves a fresh cached value without a call or a charge', async () => {
    read.resolves({ result: BALANCES, fresh: true })

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE }],
      CALLER,
    )

    expect(account.tvl).to.deep.equal({ usd: '1000.00', asOf: AS_OF })
    expect(getUsdByChain.called).to.equal(false)
    expect(consumeBudget.called).to.equal(false)
  })

  it('caches the breakdown of a fresh read under a key that names the provider', async () => {
    await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE }],
      CALLER,
    )

    const [id, value, , ttl, stale] = write.firstCall.args
    expect(id).to.equal(`valuation|v2|debank|${SAFE_A.toLowerCase()}`)
    expect(value.usdByChainId).to.deep.equal({ 1: 1234.5, 8453: 10 })
    expect([ttl, stale]).to.deep.equal([config.VALUATION.CACHE_TTL, config.VALUATION.STALE_WINDOW])
  })

  it('serves the stale value when the provider fails', async () => {
    read.resolves({ result: BALANCES, fresh: false })
    getUsdByChain.rejects(new ValuationProviderError('unavailable', 'down'))

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE }],
      CALLER,
    )

    expect(account.status).to.equal('available')
    expect(account.tvl).to.deep.equal({ usd: '1000.00', asOf: AS_OF })
  })

  it('reports a failed account without failing the others', async () => {
    getUsdByChain.withArgs(SAFE_A).rejects(new ValuationProviderError('rate-limited', 'slow down', 42))
    getUsdByChain.withArgs(SAFE_B).resolves({ 1: 5 })

    const result = await ValuationModule.resolve(
      [
        { network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE },
        { network: NetworksEnum.ethereumMainnet, address: SAFE_B as never, ...RESOLVED_SAFE },
      ],
      CALLER,
    )

    expect(result[0]).to.deep.include({ status: 'unavailable', error: { code: 'rate-limited', retryAfter: 42 } })
    expect(result[1]).to.deep.include({ status: 'available' })
  })

  it('refuses a read once the caller or the global hourly budget is spent, with no provider call', async () => {
    consumeBudget.onFirstCall().resolves(false)
    sandbox.useFakeTimers({ now: Date.parse('2026-08-26T14:01:00Z'), toFake: ['Date'] })

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE }],
      CALLER,
    )

    expect(account.error?.code).to.equal('budget-exhausted')
    // The buckets start over at the next UTC hour, 59 minutes away.
    expect(account.error?.retryAfter).to.equal(59 * 60)
    expect(getUsdByChain.called).to.equal(false)
    expect(consumeBudget.firstCall.args[0]).to.match(new RegExp(`^valuation\\|budget\\|caller\\|${CALLER}\\|`))
    expect(consumeBudget.firstCall.args[1]).to.equal(config.VALUATION.BUDGET_PER_CALLER_PER_HOUR)
  })

  describe('refusals and provider calls', () => {
    const resolveBoth = () =>
      ValuationModule.resolve(
        [
          { network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE },
          { network: NetworksEnum.ethereumMainnet, address: SAFE_B as never, ...RESOLVED_SAFE },
        ],
        CALLER,
      )
    const refusalWarnings = () =>
      warn.getCalls().filter(call => call.args[0] === 'Valuation reads refused before the provider')

    it('counts a refusal by the caller budget and warns once per request, naming the caller', async () => {
      consumeBudget.resolves(false)

      await resolveBoth()

      expect(refused.getCalls().map(call => call.args[0])).to.deep.equal([{ reason: 'caller' }, { reason: 'caller' }])
      expect(calls.called).to.equal(false)
      expect(refusalWarnings()).to.have.length(1)
      expect(refusalWarnings()[0].args[1]).to.include({ caller: CALLER, byCallerLimit: 2, byGlobalLimit: 0, busy: 0 })
    })

    it('counts a refusal by the global budget apart from the caller budget', async () => {
      // The caller budget allows each read; the global one is spent.
      consumeBudget.callsFake(async (id: string) => !id.includes('|global|'))

      await resolveBoth()

      expect(refused.getCalls().map(call => call.args[0])).to.deep.equal([{ reason: 'global' }, { reason: 'global' }])
      expect(refusalWarnings()[0].args[1]).to.include({ byCallerLimit: 0, byGlobalLimit: 2 })
    })

    it('counts a full limiter as busy', async () => {
      ;(BottleneckModule.getValuationLimiter as sinon.SinonStub).returns({
        schedule: () => Promise.reject(new Bottleneck.BottleneckError('This job has been dropped')),
      })

      await resolveBoth()

      expect(refused.getCalls().map(call => call.args[0])).to.deep.equal([{ reason: 'busy' }, { reason: 'busy' }])
      expect(calls.called).to.equal(false)
      expect(refusalWarnings()[0].args[1]).to.include({ busy: 2 })
    })

    it('counts a refusal that is answered with a stale value', async () => {
      read.resolves({ result: BALANCES, fresh: false })
      consumeBudget.resolves(false)

      const result = await resolveBoth()

      expect(result.every(account => account.status === 'available')).to.equal(true)
      expect(refused.callCount).to.equal(2)
      expect(refusalWarnings()).to.have.length(1)
    })

    it('counts each provider call, and a provider refusal is not one of ours', async () => {
      getUsdByChain
        .onFirstCall()
        .rejects(new ValuationProviderError('budget-exhausted', 'DeBank capacity limit reached', 3600))

      const result = await resolveBoth()

      expect(calls.callCount).to.equal(2)
      expect(result[0].error?.code).to.equal('budget-exhausted')
      expect(refused.called).to.equal(false)
      expect(refusalWarnings()).to.have.length(0)
    })
  })

  it('does not hand a spent caller budget to another caller reading the same address at the same time', async () => {
    const SPENT = '198.51.100.1'
    consumeBudget.callsFake(async (key: string) => !key.includes(`|caller|${SPENT}|`))
    const accounts = [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE }]

    const [[spent], [healthy]] = await Promise.all([
      ValuationModule.resolve(accounts, SPENT),
      ValuationModule.resolve(accounts, CALLER),
    ])

    expect(spent.error?.code).to.equal('budget-exhausted')
    expect(healthy.status).to.equal('available')
    expect(getUsdByChain.calledOnce).to.equal(true)
  })

  it('hands the budget back when the limiter rejects the call', async () => {
    ;(BottleneckModule.getValuationLimiter as sinon.SinonStub).returns({
      schedule: () => Promise.reject(new Bottleneck.BottleneckError('This job has been dropped')),
    })

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE }],
      CALLER,
    )

    expect(account.error?.code).to.equal('rate-limited')
    expect(refundBudget.callCount).to.equal(2)
  })

  it('reports not-configured without touching the cache or the budget', async () => {
    ;(DeBankProvider.isConfigured as sinon.SinonStub).returns(false)

    const [account] = await ValuationModule.resolve(
      [{ network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE }],
      CALLER,
    )

    expect(account.error?.code).to.equal('not-configured')
    expect(read.called).to.equal(false)
    expect(consumeBudget.called).to.equal(false)
  })

  it('answers at the deadline with the finished addresses and reports the rest unavailable', async () => {
    sandbox.stub(config.VALUATION, 'TOTAL_TIMEOUT').value(20)
    let release = () => undefined as void
    const slow = new Promise<Record<number, number>>(resolve => {
      release = () => resolve({ 1: 5 })
    })
    getUsdByChain.callsFake((address: string) => (address === SAFE_B ? slow : Promise.resolve({ 1: 5 })))

    const result = await ValuationModule.resolve(
      [
        { network: NetworksEnum.ethereumMainnet, address: SAFE_A as never, ...RESOLVED_SAFE },
        { network: NetworksEnum.ethereumMainnet, address: SAFE_B as never, ...RESOLVED_SAFE },
      ],
      CALLER,
    )

    expect(result.map(({ status }) => status)).to.deep.equal(['available', 'unavailable'])
    expect(result[1].error).to.deep.equal({ code: 'unavailable', retryAfter: 10 })

    // The read left running would stay joinable in `InFlight` for the rest of the run; let it finish.
    release()
    await slow
    await new Promise(resolve => setImmediate(resolve))
  })
})
