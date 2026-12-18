import ContractHelper from '@helpers/contractHelper'
import PluginDetector from '@helpers/pluginDetector'
import Utils from '@helpers/utils'
import logger from '@logger'
import BottleneckModule from '@modules/bottleneck'
import ProviderModule from '@modules/provider'
import { SafeReadError } from '@modules/safe/safeError'
import { SAFE_PROXY_1_0_0_BYTECODE } from '@test/mock/safeProxy'
import { NetworksEnum } from '@types'
import { expect } from 'chai'
import * as ethers from 'ethers'
import proxyquire from 'proxyquire'
import * as sinon from 'sinon'
import { type SinonSandbox } from 'sinon'

const ADDRESS = '0xd84C233A7D1578021d21E39785439bEdDB165F3D'
const OWNER = '0x1111111111111111111111111111111111111111'
const NETWORK = NetworksEnum.ethereumMainnet
const ZERO_STORAGE = `0x${'0'.repeat(64)}`
const OWNER_STORAGE = `0x${'0'.repeat(24)}${OWNER.slice(2)}`
const SAFE_BYTECODE = `0x6000${PluginDetector._generateFunctionHash(PluginDetector.SAFE_WALLET).slice(2)}`

describe('Module: safe/safeChainReader', () => {
  let sandbox: SinonSandbox
  let provider: {
    getCode: sinon.SinonStub
    getStorage: sinon.SinonStub
  }
  let contract: {
    getOwners: sinon.SinonStub
    getThreshold: sinon.SinonStub
    nonce: sinon.SinonStub
    VERSION: sinon.SinonStub
    getModulesPaginated: sinon.SinonStub
    getModules: sinon.SinonStub
  }

  const reader = (realRetry = false) =>
    proxyquire.noCallThru()('@modules/safe/safeChainReader', {
      ...(!realRetry && { '@helpers/retryRequest': { retryRequest: async <T>(fn: () => Promise<T>) => fn() } }),
      ethers: {
        ...ethers,
        Contract: function () {
          return contract
        },
      },
    }).default

  const expectNoFullInfoReads = () => {
    expect(contract.getThreshold.notCalled).to.be.true
    expect(contract.nonce.notCalled).to.be.true
    expect(contract.VERSION.notCalled).to.be.true
    expect(contract.getModulesPaginated.notCalled).to.be.true
    expect(provider.getStorage.notCalled).to.be.true
  }

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    provider = {
      getCode: sandbox.stub().resolves(SAFE_BYTECODE),
      getStorage: sandbox.stub().resolves(ZERO_STORAGE),
    }
    contract = {
      getOwners: sandbox.stub().resolves([OWNER]),
      getThreshold: sandbox.stub().resolves(1n),
      nonce: sandbox.stub().resolves(7n),
      VERSION: sandbox.stub().resolves('1.4.1'),
      getModulesPaginated: sandbox.stub().resolves([[OWNER], ethers.ZeroAddress]),
      getModules: sandbox.stub().resolves([]),
    }
    sandbox.stub(ProviderModule, 'getAnyRpcProvider').returns(provider as never)
    sandbox.stub(BottleneckModule, 'getNodeLimiter').returns({ schedule: (fn: () => unknown) => fn() } as never)
    sandbox.stub(logger, 'warn')
  })

  afterEach(() => sandbox.restore())

  describe('isSafe', () => {
    it('retries a rate limited bytecode read', async () => {
      sandbox.stub(Utils, 'wait').resolves()
      provider.getCode.onFirstCall().rejects(Object.assign(new Error('rate limited'), { status: 429 }))

      expect(await reader(true).isSafe(NETWORK, ADDRESS)).to.be.true
      expect(provider.getCode.callCount).to.equal(3)
      expect(contract.getOwners.calledOnce).to.be.true
    })

    it('returns false without reading owners when the selector is missing', async () => {
      const getBytecode = sandbox.stub(ContractHelper, 'getBytecode').resolves('0x6000')
      const module = reader()
      const readOwners = sandbox.spy(module, 'readOwners')

      expect(await module.isSafe(NETWORK, ADDRESS)).to.be.false
      expect(getBytecode.calledOnceWith(ADDRESS, NETWORK)).to.be.true
      expect(readOwners.notCalled).to.be.true
      expect(contract.getOwners.notCalled).to.be.true
    })

    it('returns false when the selector is present but owners are empty', async () => {
      const selector = PluginDetector._generateFunctionHash(PluginDetector.SAFE_WALLET)
      sandbox.stub(ContractHelper, 'getBytecode').resolves(selector)
      contract.getOwners.resolves([])

      expect(await reader().isSafe(NETWORK, ADDRESS)).to.be.false
      expect(contract.getOwners.calledOnce).to.be.true
    })

    it('returns true when the selector and owners are present', async () => {
      const selector = PluginDetector._generateFunctionHash(PluginDetector.SAFE_WALLET)
      sandbox.stub(ContractHelper, 'getBytecode').resolves(selector)

      expect(await reader().isSafe(NETWORK, ADDRESS)).to.be.true
      expect(contract.getOwners.calledOnce).to.be.true
    })

    it('returns true for a Safe proxy 1.0.0 when owners are present', async () => {
      sandbox.stub(ContractHelper, 'getBytecode').resolves(SAFE_PROXY_1_0_0_BYTECODE)

      expect(await reader().isSafe(NETWORK, ADDRESS)).to.be.true
      expect(contract.getOwners.calledOnce).to.be.true
    })
  })

  it('reads and normalizes the live chain nonce', async () => {
    const nonce = await reader().readNonce(NETWORK, ADDRESS)

    expect(nonce).to.equal('7')
    expect(provider.getCode.calledOnceWith(ADDRESS)).to.equal(true)
  })

  it('returns not-found when the address has no deployed code', async () => {
    provider.getCode.resolves('0x')

    try {
      await reader().readNonce(NETWORK, ADDRESS)
      expect.fail('expected not-found')
    } catch (error) {
      expect(error).to.be.instanceOf(SafeReadError)
      expect((error as SafeReadError).code).to.equal('not-found')
      expect((error as SafeReadError).status).to.equal(404)
    }
  })

  it('reads the Safe version', async () => {
    contract.VERSION.resolves('1.3.0')

    expect(await reader().readVersion(NETWORK, ADDRESS)).to.equal('1.3.0')
  })

  it('maps version read failures to connection-error', async () => {
    contract.VERSION.rejects(new Error('RPC down'))

    const error = await reader()
      .readVersion(NETWORK, ADDRESS)
      .catch((e: unknown) => e)

    expect(error).to.be.instanceOf(SafeReadError)
    expect((error as SafeReadError).code).to.equal('connection-error')
    expect((error as SafeReadError).status).to.equal(502)
  })

  it('maps nonce provider failures to connection-error', async () => {
    provider.getCode.rejects(new Error('RPC down'))

    try {
      await reader().readNonce(NETWORK, ADDRESS)
      expect.fail('expected connection-error')
    } catch (error) {
      expect(error).to.be.instanceOf(SafeReadError)
      expect((error as SafeReadError).code).to.equal('connection-error')
      expect((error as SafeReadError).status).to.equal(502)
    }
  })

  it('reads owners, threshold, version, modules and a configured guard', async () => {
    provider.getStorage.resolves(OWNER_STORAGE)

    const info = await reader().readInfo(NETWORK, ADDRESS)

    expect(info).to.deep.equal({
      address: ADDRESS,
      owners: [OWNER],
      threshold: 1,
      version: '1.4.1',
      nonce: '7',
      modules: [OWNER],
      guard: OWNER,
    })
    expect(contract.getOwners.calledTwice).to.equal(true)
  })

  it('reads the modules of a Safe 1.0.0 with getModules', async () => {
    provider.getCode.resolves(SAFE_PROXY_1_0_0_BYTECODE)
    contract.VERSION.resolves('1.0.0')
    contract.getModules.resolves([OWNER])

    const info = await reader().readInfo(NETWORK, ADDRESS)

    expect(info.modules).to.deep.equal([OWNER])
    expect(contract.getModulesPaginated.notCalled).to.be.true
  })

  it('fails the info read when a Safe 1.2.0 returns malformed modules, without falling back to getModules', async () => {
    contract.VERSION.resolves('1.2.0')
    contract.getModulesPaginated.rejects(Object.assign(new Error('could not decode result data'), { code: 'BAD_DATA' }))

    const error = await reader()
      .readInfo(NETWORK, ADDRESS)
      .catch((e: unknown) => e)

    expect((error as SafeReadError).code).to.equal('connection-error')
    expect(contract.getModules.notCalled).to.be.true
  })

  it('returns a null guard when the guard storage slot is zero', async () => {
    const info = await reader().readInfo(NETWORK, ADDRESS)

    expect(info.guard).to.equal(null)
  })

  it('returns not-found for info when no contract is deployed', async () => {
    provider.getCode.resolves('0x')

    try {
      await reader().readInfo(NETWORK, ADDRESS)
      expect.fail('expected not-found')
    } catch (error) {
      expect(error).to.be.instanceOf(SafeReadError)
      expect((error as SafeReadError).code).to.equal('not-found')
    }
    expect(contract.getOwners.notCalled).to.be.true
    expectNoFullInfoReads()
  })

  it('returns not-found before full info when the Safe selector is missing', async () => {
    provider.getCode.resolves('0x6370a08231')

    const error = (await reader()
      .readInfo(NETWORK, ADDRESS)
      .catch(error => error)) as SafeReadError
    expect(error.code).to.equal('not-found')
    expect(error.status).to.equal(404)
    expect(contract.getOwners.notCalled).to.be.true
    expectNoFullInfoReads()
  })

  it('returns not-found before full info when the owner list is empty', async () => {
    contract.getOwners.resolves([])

    const error = (await reader()
      .readInfo(NETWORK, ADDRESS)
      .catch(error => error)) as SafeReadError
    expect(error.code).to.equal('not-found')
    expect(contract.getOwners.calledOnce).to.be.true
    expectNoFullInfoReads()
  })

  it('returns not-found before full info when the owner call reverts', async () => {
    contract.getOwners.rejects(Object.assign(new Error('execution reverted'), { code: 'CALL_EXCEPTION' }))
    sandbox.stub(logger, 'verbose')

    const error = (await reader(true)
      .readInfo(NETWORK, ADDRESS)
      .catch(error => error)) as SafeReadError
    expect(error.code).to.equal('not-found')
    expect(contract.getOwners.calledOnce).to.be.true
    expectNoFullInfoReads()
  })

  it('keeps undecodable owner data as a failed read', async () => {
    contract.getOwners.rejects(Object.assign(new Error('could not decode result data'), { code: 'BAD_DATA' }))

    const error = (await reader()
      .readInfo(NETWORK, ADDRESS)
      .catch(error => error)) as SafeReadError
    expect(error.code).to.equal('connection-error')
    expect(contract.getOwners.calledOnce).to.be.true
    expectNoFullInfoReads()
  })

  it('keeps an owner timeout as a failed read', async () => {
    contract.getOwners.rejects(Object.assign(new Error('timeout'), { code: 'TIMEOUT' }))

    const error = (await reader()
      .readInfo(NETWORK, ADDRESS)
      .catch(error => error)) as SafeReadError
    expect(error.code).to.equal('connection-error')
    expectNoFullInfoReads()
  })

  it('keeps a call exception without revert data as a failed read', async () => {
    contract.getOwners.rejects(
      Object.assign(new Error('missing revert data'), {
        code: 'CALL_EXCEPTION',
        data: null,
        info: { error: { code: -32000, message: 'header not found' } },
      }),
    )

    const error = (await reader()
      .readInfo(NETWORK, ADDRESS)
      .catch(error => error)) as SafeReadError
    expect(error.code).to.equal('connection-error')
    expect(contract.getOwners.calledOnce).to.be.true
    expectNoFullInfoReads()
  })

  it('rejects an invalid chain threshold', async () => {
    contract.getThreshold.resolves(2n)

    try {
      await reader().readInfo(NETWORK, ADDRESS)
      expect.fail('expected invalid-response')
    } catch (error) {
      expect(error).to.be.instanceOf(SafeReadError)
      expect((error as SafeReadError).code).to.equal('invalid-response')
      expect((error as SafeReadError).status).to.equal(502)
    }
  })

  it('rejects an invalid guard storage response', async () => {
    provider.getStorage.resolves(undefined)

    try {
      await reader().readInfo(NETWORK, ADDRESS)
      expect.fail('expected invalid-response')
    } catch (error) {
      expect(error).to.be.instanceOf(SafeReadError)
      expect((error as SafeReadError).code).to.equal('invalid-response')
    }
  })

  it('rejects malformed guard storage bytes as invalid-response', async () => {
    provider.getStorage.resolves('0x0')

    try {
      await reader().readInfo(NETWORK, ADDRESS)
      expect.fail('expected invalid-response')
    } catch (error) {
      expect(error).to.be.instanceOf(SafeReadError)
      expect((error as SafeReadError).code).to.equal('invalid-response')
      expect((error as SafeReadError).status).to.equal(502)
    }
  })

  it('maps info provider failures to connection-error', async () => {
    provider.getCode.rejects(new Error('RPC down'))

    try {
      await reader().readInfo(NETWORK, ADDRESS)
      expect.fail('expected connection-error')
    } catch (error) {
      expect(error).to.be.instanceOf(SafeReadError)
      expect((error as SafeReadError).code).to.equal('connection-error')
    }
  })

  it('reads the owner set of a Safe', async () => {
    expect(await reader().readOwners(NETWORK, ADDRESS)).to.deep.equal([OWNER])
  })

  it('skips a zero-address body without probing the chain', async () => {
    expect(await reader().readOwners(NETWORK, ethers.ZeroAddress)).to.equal(null)
    expect(provider.getCode.notCalled).to.equal(true)
  })

  it('throws when an owner probe has no deployed code', async () => {
    provider.getCode.resolves('0x')

    await expect(reader().readOwners(NETWORK, ADDRESS)).to.be.rejected
  })

  it('throws when an owner probe returns undecodable data', async () => {
    contract.getOwners.rejects(Object.assign(new Error('could not decode result data'), { code: 'BAD_DATA' }))

    await expect(reader().readOwners(NETWORK, ADDRESS)).to.be.rejected
  })

  it('reports a deployed reverting custom contract as null', async () => {
    contract.getOwners.rejects(Object.assign(new Error('execution reverted'), { code: 'CALL_EXCEPTION' }))
    sandbox.stub(logger, 'verbose')

    expect(await reader().readOwners(NETWORK, ADDRESS)).to.equal(null)
  })

  it('throws when the owner read fails, so a caller cannot read an outage as "no owners"', async () => {
    contract.getOwners.rejects(Object.assign(new Error('server error'), { code: 'SERVER_ERROR' }))

    await expect(reader().readOwners(NETWORK, ADDRESS)).to.be.rejectedWith('server error')
  })
})
