import ContractHelper from '@helpers/contractHelper'
import PluginDetector from '@helpers/pluginDetector'
import ProxyContractHelper from '@helpers/proxyContract'
import Logger from '@logger'
import { SAFE_PROXY_1_0_0_BYTECODE } from '@test/mock/safeProxy'
import { IPluginInterfaceType, NetworksEnum, VotingBodyBrandIdentity } from '@types'
import { expect } from 'chai'
import { ZeroAddress } from 'ethers'
import { beforeEach } from 'mocha'
import * as sinon from 'sinon'
import { SinonSandbox } from 'sinon'

describe('Helper: PluginDetector', () => {
  let sandbox: SinonSandbox

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    sandbox.stub(Logger, 'error')
  })

  afterEach(() => {
    sandbox.restore()
  })

  const simulateBytecodeForFunctions = (functions: string[]): string => {
    // Construct a bytecode string that includes the first 10 characters of the keccak hash for each function signature
    return '0x' + functions.map(func => PluginDetector._generateFunctionHash(func).replace('0x', '')).join('')
  }

  it('should return unknown plugin for ZeroAddress', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress')
    const result = await PluginDetector.detectPluginType(ZeroAddress, NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.unknown)
    expect(result.proxy).to.be.false
    expect(result.hasTarget).to.be.false
    expect(result.implementationAddress).to.be.null
    expect(getImplementationAddressStub.notCalled).to.be.true
  })

  it('should detect tokenVoting plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions([...PluginDetector.TOKEN_VOTING_FUNCTIONS, ...PluginDetector.HAS_TARGET]))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.tokenVoting)
    expect(result.proxy).to.be.false
    expect(result.hasTarget).to.be.true
    expect(result.isObjection).to.be.false
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should detect objection plugin as tokenVoting with isObjection flag', async () => {
    sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(
        simulateBytecodeForFunctions([
          ...PluginDetector.TOKEN_VOTING_FUNCTIONS,
          ...PluginDetector.OBJECTION_FUNCTIONS,
          ...PluginDetector.HAS_TARGET,
        ]),
      )

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.tokenVoting)
    expect(result.isObjection).to.be.true
    expect(result.hasTarget).to.be.true
  })

  it('should detect spp plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox.stub(ContractHelper, 'getBytecode').resolves(simulateBytecodeForFunctions(PluginDetector.SPP_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.spp)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should detect multisig plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(PluginDetector.MULTISIG_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.multisig)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should detect admin plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox.stub(ContractHelper, 'getBytecode').resolves(simulateBytecodeForFunctions(PluginDetector.ADMIN_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.admin)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should detect gauge plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(PluginDetector.GAUGE_VOTER_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.gauge)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should detect lockToVote plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(PluginDetector.LOCK_TO_VOTE_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.lockToVote)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should detect capitalDistributor plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(PluginDetector.CAPITAL_DISTRIBUTION_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.capitalDistributor)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should detect router plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(PluginDetector.ROUTER_PLUGIN_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.router)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should detect claimer plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(PluginDetector.CLAIMER_PLUGIN_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.claimer)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should detect crossChainController plugin', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(PluginDetector.CROSS_CHAIN_CONTROLLER_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.crossChainController)
    expect(getImplementationAddressStub.calledOnce).to.be.true
  })

  it('should detect crossChainController behind a UUPS proxy via the implementation', async () => {
    const implementation = '0xImplementation'
    const getImplementationAddressStub = sandbox
      .stub(ProxyContractHelper, 'getImplementationAddress')
      .resolves(implementation)
    const getBytecodeStub = sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(PluginDetector.CROSS_CHAIN_CONTROLLER_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xProxy', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.crossChainController)
    expect(result.proxy).to.be.true
    expect(result.implementationAddress).to.equal(implementation)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getBytecodeStub.calledWith(implementation, NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should not classify a partial crossChainController selector match', async () => {
    sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(['forwardMessage(uint256,uint256,bytes)']))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.unknown)
  })

  it('should return unknown plugin when bytecode does not match any functions', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox.stub(ContractHelper, 'getBytecode').resolves('0xUnrelatedBytecodeThatDoesNotMatchAnyFunctionHashes')

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.unknown)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should get getCode from implementation address if proxy is set', async () => {
    const implementationAddress = '0xImplementation'
    const getImplementationAddressStub = sandbox
      .stub(ProxyContractHelper, 'getImplementationAddress')
      .resolves(implementationAddress)
    sandbox
      .stub(ContractHelper, 'getBytecode')
      .resolves(simulateBytecodeForFunctions(PluginDetector.MULTISIG_FUNCTIONS))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.multisig)
    expect(result.proxy).to.be.true
    expect(result.implementationAddress).to.equal(implementationAddress)
    expect(getImplementationAddressStub.calledOnce).to.be.true
    expect(getImplementationAddressStub.calledWith('0xAddress', NetworksEnum.ethereumMainnet)).to.be.true
  })

  it('should handle an error when fetching bytecode', async () => {
    const getImplementationAddressStub = sandbox.stub(ProxyContractHelper, 'getImplementationAddress').resolves(null)
    sandbox.stub(ContractHelper, 'getBytecode').rejects(new Error('Failed to fetch bytecode'))

    const result = await PluginDetector.detectPluginType('0xAddress', NetworksEnum.ethereumMainnet)
    expect(result.type).to.equal(IPluginInterfaceType.unknown)
    expect(result.proxy).to.be.false
    expect(result.implementationAddress).to.be.null
    expect(getImplementationAddressStub.calledOnce).to.be.true
  })

  describe('detectAddressType', () => {
    it('should return EOA for ZeroAddress', async () => {
      const result = await PluginDetector.detectAddressType(ZeroAddress, NetworksEnum.ethereumMainnet)
      expect(result).to.equal(VotingBodyBrandIdentity.EOA)
    })

    it('should return EOA for address with no code', async () => {
      sandbox.stub(ContractHelper, 'getBytecode').resolves(null)

      const result = await PluginDetector.detectAddressType('0xAddress', NetworksEnum.ethereumMainnet)
      expect(result).to.equal(VotingBodyBrandIdentity.EOA)
    })

    it('should return SAFE for Safe wallet contract', async () => {
      const safeWalletBytecode = '0x' + PluginDetector._generateFunctionHash(PluginDetector.SAFE_WALLET).substring(2)

      sandbox.stub(ContractHelper, 'getBytecode').resolves(safeWalletBytecode)

      const result = await PluginDetector.detectAddressType('0xSafeAddress', NetworksEnum.ethereumMainnet)
      expect(result).to.equal(VotingBodyBrandIdentity.SAFE)
    })

    it('should return SAFE for a Safe proxy 1.0.0', async () => {
      sandbox.stub(ContractHelper, 'getBytecode').resolves(SAFE_PROXY_1_0_0_BYTECODE)

      const result = await PluginDetector.detectAddressType('0xSafeAddress', NetworksEnum.ethereumMainnet)
      expect(result).to.equal(VotingBodyBrandIdentity.SAFE)
    })

    it('should return OTHER when the Safe proxy 1.0.0 code is not at the start', async () => {
      sandbox.stub(ContractHelper, 'getBytecode').resolves(`0x6000${SAFE_PROXY_1_0_0_BYTECODE.slice(2)}`)

      const result = await PluginDetector.detectAddressType('0xContractAddress', NetworksEnum.ethereumMainnet)
      expect(result).to.equal(VotingBodyBrandIdentity.OTHER)
    })

    it('should return OTHER for contract that is not a Safe wallet', async () => {
      sandbox.stub(ContractHelper, 'getBytecode').resolves('0xSomeContractBytecode')

      const result = await PluginDetector.detectAddressType('0xContractAddress', NetworksEnum.ethereumMainnet)
      expect(result).to.equal(VotingBodyBrandIdentity.OTHER)
    })

    it('should handle an error when fetching code', async () => {
      sandbox.stub(ContractHelper, 'getBytecode').rejects(new Error('Failed to fetch code'))

      const result = await PluginDetector.detectAddressType('0xAddress', NetworksEnum.ethereumMainnet)
      expect(result).to.equal(VotingBodyBrandIdentity.OTHER)
    })
  })
})
