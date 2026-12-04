import { Models } from '@dbModels'
import TokenUtils from '@helpers/tokenUtils'
import Web3Helper from '@helpers/web3'
import Web3Utils from '@helpers/web3Utils'
import Logger from '@logger'
import DbTx from '@modules/dbTx'
import { ProxyToken } from '@modules/proxyToken'
import { DaoAssets } from '@services/aragon-dao/daoAssets'
import { DaoMetrics } from '@services/aragon-dao/daoMetrics'
import { FakeAsset } from '@test/mock/fakeAsset'
import { ITokenType, NetworksEnum, SpamSource } from '@types'
import { expect } from 'chai'
import * as sinon from 'sinon'
import { SinonSandbox } from 'sinon'

describe('AragonDao:Assets', () => {
  let sandbox: SinonSandbox
  let loggerWarnStub: sinon.SinonStub

  beforeEach(async () => {
    sandbox = sinon.createSandbox()
  })

  afterEach(async () => {
    sandbox?.restore()
  })

  describe('start', () => {
    it('should start the AggregatorAssets and process a DAO', async () => {
      const stubLogger = sandbox.stub(Logger, 'verbose')
      const daoStub = sandbox.stub(Models.Dao, 'findByAddress').resolves({
        address: '0x123',
        network: NetworksEnum.ethereumMainnet,
      } as any)
      const onDocumentStub = sandbox.stub(DaoAssets, 'onDocument').resolves()

      await DaoAssets.start({ daoAddress: '0x123', network: NetworksEnum.ethereumMainnet })

      expect(stubLogger.calledWith('Start DaoAssets' as any)).to.be.true
      expect(daoStub.calledOnceWith('0x123', NetworksEnum.ethereumMainnet)).to.be.true
      expect(onDocumentStub.calledOnce).to.be.true
      expect(stubLogger.calledWith('End DaoAssets' as any)).to.be.true
    })

    it('should return if dao not found', async () => {
      const stubLogger = sandbox.stub(Logger, 'verbose')
      sandbox.stub(Models.Dao, 'findByAddress').resolves(null)

      await DaoAssets.start({ daoAddress: '0xInvalidDao', network: NetworksEnum.ethereumMainnet })

      expect(stubLogger.calledOnceWith('Start DaoAssets' as any)).to.be.true
    })
  })

  describe('onDocument', () => {
    it('should process a document and call required services', async () => {
      const dao = { address: '0x123', network: NetworksEnum.ethereumMainnet } as any
      const stubAssets = sandbox.stub(DaoAssets, 'assets').resolves()
      const stubMetrics = sandbox.stub(DaoMetrics, 'start').resolves()

      await DaoAssets.onDocument(dao)

      expect(stubAssets.calledOnceWith(dao)).to.be.true
      expect(stubMetrics.calledOnceWith({ daoAddress: dao.address, network: dao.network })).to.be.true
    })
  })

  describe('syncToken', () => {
    beforeEach(async () => {
      sandbox.stub(Web3Utils, 'parseAddress').returnsArg(0)
      loggerWarnStub = sandbox.stub(Logger, 'warn')
      for (const network of [NetworksEnum.ethereumMainnet, NetworksEnum.ethereumSepolia, NetworksEnum.zksyncMainnet]) {
        await Models.Dao.create({ address: '0xDao', network, creatorAddress: '0xCreator' })
      }
    })

    it('skips a token job when the DAO exists only on another network', async () => {
      const tokenStub = sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ decimals: 18 } as any)
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()

      await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.baseMainnet,
      })

      expect(tokenStub.called).to.be.false
      expect(applyStub.called).to.be.false
      expect(await Models.Asset.countDocuments({ daoAddress: '0xDao', network: NetworksEnum.baseMainnet })).to.equal(0)
    })

    it('skips a token job for a Safe that is not tracked, and reports the balance as not stored', async () => {
      await Models.SafeAccount.ensure(NetworksEnum.ethereumMainnet, '0xSafe')
      const tokenStub = sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ decimals: 18 } as any)
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xSafe',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
      })

      // A Safe untracked mid-rescan must not count as having its balances.
      expect(synced).to.be.false
      expect(tokenStub.called).to.be.false
      expect(applyStub.called).to.be.false
    })

    it('keeps the row and reports the token unsettled when it cannot be judged', async () => {
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('unknown')
      const tokenStub = sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ decimals: 18 } as any)
      await Models.Asset.create({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
        amount: '7',
      } as any)

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
      })

      expect(synced).to.be.false
      expect(tokenStub.called).to.be.false
      const row = await Models.Asset.findExistingLog({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
      })
      expect(row?.amount).to.equal('7')
      expect(loggerWarnStub.calledWithMatch('syncToken skipped: token could not be judged' as any)).to.be.true
    })

    it('reports the token unsettled when its balance write does not commit', async () => {
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10', decimals: 18 } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: 500n, unreadable: false })
      sandbox.stub(Logger, 'error')
      // `executeTxFn` resolves with the existing row on a duplicate key instead of the write's own result.
      sandbox.stub(DbTx, 'executeTxFn').resolves({ id: 'existing' })

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
        skipMetrics: true,
      })

      expect(synced).to.be.false
    })

    it('recomputes dao metrics after applying the balance', async () => {
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10', decimals: 18 } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: 500n, unreadable: false })
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
      })

      expect(synced).to.be.true
      expect(applyStub.calledOnce).to.be.true
      expect(metricsStub.calledOnceWith({ daoAddress: '0xDao', network: NetworksEnum.ethereumMainnet })).to.be.true
    })

    it('removes an existing asset and recomputes metrics when the token is now spam', async () => {
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('excluded')
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
      })

      // Spam is left out for good, which settles the token.
      expect(synced).to.be.true
      expect(applyStub.calledOnce).to.be.true
      expect(applyStub.firstCall.args[0]).to.include({ amount: '0', token: null })
      expect(metricsStub.calledOnce).to.be.true
    })

    it('skips apply and metrics, and reports the failure, when the balance read fails', async () => {
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10', decimals: 18 } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: null, unreadable: false })
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
      })

      expect(synced).to.be.false
      expect(applyStub.called).to.be.false
      expect(metricsStub.called).to.be.false
    })

    it('does not recompute metrics when skipMetrics is set', async () => {
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10', decimals: 18 } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: 500n, unreadable: false })
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
        skipMetrics: true,
      })

      expect(applyStub.calledOnce).to.be.true
      expect(metricsStub.called).to.be.false
    })

    it('removes a stale native ERC20 alias asset before redirecting to syncNative', async () => {
      const nativeAlias = '0x000000000000000000000000000000000000800A'
      const stubLogger = sandbox.stub(Logger, 'verbose')
      const syncableStub = sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      const tokenStub = sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10', decimals: 18 } as any)
      const syncNativeStub = sandbox.stub(DaoAssets, 'syncNative').resolves(false)
      await Models.Asset.create({
        daoAddress: '0xDao',
        tokenAddress: nativeAlias,
        network: NetworksEnum.zksyncMainnet,
        amount: '1',
      } as any)

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: nativeAlias,
        network: NetworksEnum.zksyncMainnet,
        skipMetrics: true,
      })

      // The alias settles with the native balance it stands for.
      expect(synced).to.be.false
      expect(syncableStub.called).to.be.false
      expect(tokenStub.called).to.be.false
      expect(
        await Models.Asset.findExistingLog({
          daoAddress: '0xDao',
          tokenAddress: nativeAlias,
          network: NetworksEnum.zksyncMainnet,
        }),
      ).to.be.null
      expect(
        syncNativeStub.calledOnceWith({ daoAddress: '0xDao', network: NetworksEnum.zksyncMainnet, skipMetrics: true }),
      ).to.be.true
      expect(stubLogger.calledWithMatch('syncToken redirected: native ERC20 alias' as any)).to.be.true
    })

    it('skips non-fungible tokens and clears any stale asset row so an NFT is never a balance asset', async () => {
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ type: ITokenType.ERC721, decimals: 0 } as any)
      const balanceStub = sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: 3n, unreadable: false })
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      await DaoAssets.syncToken({ daoAddress: '0xDao', tokenAddress: '0xNft', network: NetworksEnum.ethereumMainnet })

      expect(balanceStub.called).to.be.false
      expect(applyStub.calledOnce).to.be.true
      expect(applyStub.firstCall.args[0]).to.include({ amount: '0', token: null })
      expect(metricsStub.calledOnce).to.be.true
      expect(loggerWarnStub.calledWithMatch('syncToken skipped: non-fungible token' as any)).to.be.true
    })

    it('marks a token spam and clears its row when the contract cannot answer balanceOf', async () => {
      const updateStub = sandbox.stub().resolves()
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({
        type: ITokenType.unknown,
        decimals: 18,
        spamScore: 1,
        isGovernance: false,
        update: updateStub,
      } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: null, unreadable: true })
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xFake',
        network: NetworksEnum.ethereumMainnet,
      })

      // Marked spam and its row removed: the token is settled.
      expect(synced).to.be.true
      expect(updateStub.calledOnce).to.be.true
      expect(updateStub.firstCall.args[0]).to.include({ isSpam: true, spamSource: SpamSource.UNREADABLE })
      expect(applyStub.firstCall.args[0]).to.include({ amount: '0', token: null })
      expect(metricsStub.calledOnce).to.be.true
    })

    it('scores the spam mark above the level RefreshSpamTokens would undo', async () => {
      const updateStub = sandbox.stub().resolves()
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({
        type: ITokenType.unknown,
        decimals: 18,
        spamScore: 1,
        isGovernance: false,
        update: updateStub,
      } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: null, unreadable: true })
      sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      sandbox.stub(DaoMetrics, 'start').resolves()

      await DaoAssets.syncToken({ daoAddress: '0xDao', tokenAddress: '0xFake', network: NetworksEnum.ethereumMainnet })

      expect(updateStub.firstCall.args[0].spamScore).to.be.at.least(2)
    })

    it('keeps a higher existing spam score instead of lowering it', async () => {
      const updateStub = sandbox.stub().resolves()
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({
        type: ITokenType.unknown,
        decimals: 18,
        spamScore: 9,
        isGovernance: false,
        update: updateStub,
      } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: null, unreadable: true })
      sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      sandbox.stub(DaoMetrics, 'start').resolves()

      await DaoAssets.syncToken({ daoAddress: '0xDao', tokenAddress: '0xFake', network: NetworksEnum.ethereumMainnet })

      expect(updateStub.firstCall.args[0].spamScore).to.equal(9)
    })

    it('never marks a governance token spam even when balanceOf cannot be read', async () => {
      const updateStub = sandbox.stub().resolves()
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({
        type: ITokenType.ERC20,
        decimals: 18,
        spamScore: 0,
        isGovernance: true,
        update: updateStub,
      } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: null, unreadable: true })
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xGov',
        network: NetworksEnum.ethereumMainnet,
      })

      // An empty revert may be a flaky RPC, not a missing `balanceOf`: a token that stays in keeps its row, unverified.
      expect(synced).to.be.false
      expect(updateStub.called).to.be.false
      expect(applyStub.called).to.be.false
      expect(metricsStub.called).to.be.false
    })

    it('never marks a token spam on a testnet even when balanceOf cannot be read', async () => {
      const updateStub = sandbox.stub().resolves()
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({
        type: ITokenType.unknown,
        decimals: 18,
        spamScore: 1,
        isGovernance: false,
        update: updateStub,
      } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: null, unreadable: true })
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      await DaoAssets.syncToken({ daoAddress: '0xDao', tokenAddress: '0xFake', network: NetworksEnum.ethereumSepolia })

      expect(updateStub.called).to.be.false
      expect(applyStub.called).to.be.false
      expect(metricsStub.called).to.be.false
    })

    it('leaves the asset row alone when the balance read fails for a transient reason', async () => {
      const updateStub = sandbox.stub().resolves()
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({
        type: ITokenType.ERC20,
        decimals: 18,
        spamScore: 0,
        isGovernance: false,
        update: updateStub,
      } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: null, unreadable: false })
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()

      await DaoAssets.syncToken({ daoAddress: '0xDao', tokenAddress: '0xToken', network: NetworksEnum.ethereumMainnet })

      expect(updateStub.called).to.be.false
      expect(applyStub.called).to.be.false
    })

    it('logs an error and returns when the token is not found', async () => {
      const stubLogger = sandbox.stub(Logger, 'error')
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves(null)
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
      })

      expect(synced).to.be.false
      expect(applyStub.called).to.be.false
      expect(stubLogger.calledWithMatch('syncToken token not found' as any)).to.be.true
    })

    it('logs an error on failure and reports it', async () => {
      const stubLogger = sandbox.stub(Logger, 'error')
      sandbox.stub(TokenUtils, 'tokenSyncability').throws(new Error('Test Error'))

      const synced = await DaoAssets.syncToken({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
      })

      expect(synced).to.be.false
      expect(stubLogger.calledWithMatch('error syncToken' as any)).to.be.true
    })

    it('falls back to the raw addresses and zero decimals when parse and decimals are missing', async () => {
      ;(Web3Utils.parseAddress as sinon.SinonStub).resetBehavior()
      ;(Web3Utils.parseAddress as sinon.SinonStub).returns(null)
      sandbox.stub(TokenUtils, 'tokenSyncability').resolves('syncable')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10' } as any)
      sandbox.stub(Web3Helper, 'getERC20BalanceResult').resolves({ balance: 500n, unreadable: false })
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      sandbox.stub(DaoMetrics, 'start').resolves()

      await DaoAssets.syncToken({ daoAddress: '0xDao', tokenAddress: '0xToken', network: NetworksEnum.ethereumMainnet })

      expect(applyStub.calledOnce).to.be.true
      expect(applyStub.firstCall.args[0]).to.include({ daoAddress: '0xDao', tokenAddress: '0xToken', amount: '500' })
    })
  })

  describe('syncNative', () => {
    beforeEach(async () => {
      sandbox.stub(Web3Utils, 'parseAddress').returnsArg(0)
      await Models.Dao.create({
        address: '0xDao',
        network: NetworksEnum.ethereumMainnet,
        creatorAddress: '0xCreator',
      })
    })

    it('skips a native job for an address without a DAO or Safe', async () => {
      const tokenStub = sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ decimals: 18 } as any)
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()

      await DaoAssets.syncNative({ daoAddress: '0xForeign', network: NetworksEnum.ethereumMainnet })

      expect(tokenStub.called).to.be.false
      expect(applyStub.called).to.be.false
      expect(await Models.Asset.countDocuments({ daoAddress: '0xForeign' })).to.equal(0)
    })

    it('skips a native job for a Safe that is not tracked', async () => {
      await Models.SafeAccount.ensure(NetworksEnum.ethereumMainnet, '0xSafe')
      const tokenStub = sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ decimals: 18 } as any)
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()

      await DaoAssets.syncNative({ daoAddress: '0xSafe', network: NetworksEnum.ethereumMainnet })

      expect(tokenStub.called).to.be.false
      expect(applyStub.called).to.be.false
    })

    it('reads the native balance and recomputes dao metrics after applying it', async () => {
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10', decimals: 18 } as any)
      sandbox.stub(Web3Helper, 'getNativeBalance').resolves('0x3e8')
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      const synced = await DaoAssets.syncNative({ daoAddress: '0xDao', network: NetworksEnum.ethereumMainnet })

      expect(synced).to.be.true
      expect(applyStub.calledOnce).to.be.true
      expect(applyStub.firstCall.args[0]).to.include({
        daoAddress: '0xDao',
        tokenAddress: '0x0000000000000000000000000000000000000000',
      })
      expect(metricsStub.calledOnceWith({ daoAddress: '0xDao', network: NetworksEnum.ethereumMainnet })).to.be.true
    })

    it('logs an error and returns when the native token is not found', async () => {
      const stubLogger = sandbox.stub(Logger, 'error')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves(null)
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()

      const synced = await DaoAssets.syncNative({ daoAddress: '0xDao', network: NetworksEnum.ethereumMainnet })

      expect(synced).to.be.false
      expect(applyStub.called).to.be.false
      expect(stubLogger.calledWithMatch('syncNative token not found' as any)).to.be.true
    })

    it('skips apply and metrics, and reports the failure, when the balance read fails', async () => {
      const stubLogger = sandbox.stub(Logger, 'warn')
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10', decimals: 18 } as any)
      sandbox.stub(Web3Helper, 'getNativeBalance').resolves(null)
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      const synced = await DaoAssets.syncNative({ daoAddress: '0xDao', network: NetworksEnum.ethereumMainnet })

      expect(synced).to.be.false
      expect(applyStub.called).to.be.false
      expect(metricsStub.called).to.be.false
      expect(stubLogger.calledWithMatch('syncNative skipped: balance read failed' as any)).to.be.true
    })

    it('logs an error on failure and reports it', async () => {
      const stubLogger = sandbox.stub(Logger, 'error')
      sandbox.stub(ProxyToken, 'saveAndGetToken').throws(new Error('Test Error'))

      const synced = await DaoAssets.syncNative({ daoAddress: '0xDao', network: NetworksEnum.ethereumMainnet })

      expect(synced).to.be.false
      expect(stubLogger.calledWithMatch('error syncNative' as any)).to.be.true
    })

    it('does not recompute metrics when skipMetrics is set', async () => {
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10', decimals: 18 } as any)
      sandbox.stub(Web3Helper, 'getNativeBalance').resolves('0x3e8')
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const metricsStub = sandbox.stub(DaoMetrics, 'start').resolves()

      await DaoAssets.syncNative({ daoAddress: '0xDao', network: NetworksEnum.ethereumMainnet, skipMetrics: true })

      expect(applyStub.calledOnce).to.be.true
      expect(metricsStub.called).to.be.false
    })

    it('falls back to the raw address and zero decimals when parse and decimals are missing', async () => {
      ;(Web3Utils.parseAddress as sinon.SinonStub).resetBehavior()
      ;(Web3Utils.parseAddress as sinon.SinonStub).returns(null)
      sandbox.stub(ProxyToken, 'saveAndGetToken').resolves({ priceUsd: '10' } as any)
      sandbox.stub(Web3Helper, 'getNativeBalance').resolves('0x3e8')
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      sandbox.stub(DaoMetrics, 'start').resolves()

      await DaoAssets.syncNative({ daoAddress: '0xDao', network: NetworksEnum.ethereumMainnet })

      expect(applyStub.calledOnce).to.be.true
      expect(applyStub.firstCall.args[0]).to.include({ daoAddress: '0xDao', amount: '1000' })
    })
  })

  describe('_applyTokenBalance', () => {
    it('upserts the asset row when the amount is positive', async () => {
      const upsertStub = sandbox.stub(DaoAssets, '_upsertAsset').resolves()

      await DaoAssets._applyTokenBalance({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
        amount: '500',
        token: { priceUsd: '10', decimals: 18 },
      })

      expect(upsertStub.calledOnce).to.be.true
      expect(upsertStub.firstCall.args[0]).to.include({ amount: '500', label: 'Asset (targeted)' })
    })

    it('removes an existing asset row on a confirmed zero balance', async () => {
      const stubLogger = sandbox.stub(Logger, 'verbose')
      const upsertStub = sandbox.stub(DaoAssets, '_upsertAsset').resolves()
      sandbox.stub(Models.Asset, 'findExistingLog').resolves({ id: 'asset1' } as any)
      const deleteManyStub = sandbox.stub(Models.Asset, 'deleteMany').resolves({ deletedCount: 1, acknowledged: true })

      await DaoAssets._applyTokenBalance({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
        amount: '0',
        token: null,
      })

      expect(upsertStub.called).to.be.false
      expect(deleteManyStub.calledOnce).to.be.true
      expect(stubLogger.calledWithMatch('Deleted zero-balance asset' as any)).to.be.true
    })

    it('does not delete when no asset row exists on a zero balance', async () => {
      const upsertStub = sandbox.stub(DaoAssets, '_upsertAsset').resolves()
      sandbox.stub(Models.Asset, 'findExistingLog').resolves(null)
      const deleteManyStub = sandbox.stub(Models.Asset, 'deleteMany').resolves({ deletedCount: 0, acknowledged: true })

      await DaoAssets._applyTokenBalance({
        daoAddress: '0xDao',
        tokenAddress: '0xToken',
        network: NetworksEnum.ethereumMainnet,
        amount: '0',
        token: null,
      })

      expect(upsertStub.called).to.be.false
      expect(deleteManyStub.called).to.be.false
    })
  })

  describe('_commitAssetWrite', () => {
    it('throws when the commit fails, so an aborted write is not counted as stored', async () => {
      sandbox.stub(Logger, 'warn')
      const write = sandbox.stub().callsFake(async session => {
        await session.abortTransaction()
      })

      await expect(DaoAssets._commitAssetWrite(write)).to.be.rejected
      expect(write.calledOnce).to.be.true
    })

    it('throws when the write resolves with something else than its own commit', async () => {
      sandbox.stub(DbTx, 'executeTxFn').resolves({ id: 'existing' })

      await expect(DaoAssets._commitAssetWrite(async () => undefined)).to.be.rejectedWith('Asset write did not commit')
    })
  })

  describe('_upsertAsset', () => {
    it('creates a new asset row when none exists', async () => {
      const stubLogger = sandbox.stub(Logger, 'verbose')

      await DaoAssets._upsertAsset({
        daoAddress: FakeAsset.daoAddress,
        tokenAddress: FakeAsset.tokenAddress,
        network: FakeAsset.network,
        amount: '500',
        token: { priceUsd: '10', decimals: 18 },
        label: 'Asset (targeted)',
      })

      const assetDb = await Models.Asset.findExistingLog({
        daoAddress: FakeAsset.daoAddress,
        tokenAddress: FakeAsset.tokenAddress,
        network: FakeAsset.network,
      })
      expect(assetDb).to.not.be.null
      expect(assetDb?.amount).to.eq('500')
      expect(Number(assetDb?.amountUsd)).to.eq(5000)
      expect(stubLogger.calledWithMatch('New Asset (targeted)' as any)).to.be.true
    })

    it('updates the existing asset row when one already exists', async () => {
      const stubLogger = sandbox.stub(Logger, 'verbose')
      await Models.Asset.create(FakeAsset as any)

      await DaoAssets._upsertAsset({
        daoAddress: FakeAsset.daoAddress,
        tokenAddress: FakeAsset.tokenAddress,
        network: FakeAsset.network,
        amount: '750',
        token: null,
        label: 'Asset (targeted)',
      })

      const assetDb = await Models.Asset.findExistingLog({
        daoAddress: FakeAsset.daoAddress,
        tokenAddress: FakeAsset.tokenAddress,
        network: FakeAsset.network,
      })
      expect(assetDb?.amount).to.eq('750')
      // token is null → priceUsd/decimals fall back to '0'/0, so amountUsd is zeroed
      expect(Number(assetDb?.amountUsd)).to.eq(0)
      expect(await Models.Asset.countDocuments()).to.eq(1)
      expect(stubLogger.calledWithMatch('Update Asset (targeted)' as any)).to.be.true
    })
  })

  describe('assets', () => {
    it('re-verifies the union of transfer history and existing asset rows, then native', async () => {
      const stubTransferTokens = sandbox.stub(Models.Transaction, 'distinct').resolves(['0xTokenA', '0xTokenB'])
      const stubAssetTokens = sandbox.stub(Models.Asset, 'distinct').resolves(['0xTokenB', '0xTokenC'])
      const syncTokenStub = sandbox.stub(DaoAssets, 'syncToken').resolves()
      const syncNativeStub = sandbox.stub(DaoAssets, 'syncNative').resolves()

      const result = await DaoAssets.assets({ address: '0xDao', network: NetworksEnum.ethereumMainnet } as any)

      expect(stubTransferTokens.calledOnce).to.be.true
      expect(stubAssetTokens.calledOnce).to.be.true
      // deduped union: A, B, C — each synced exactly once, metrics deferred to onDocument
      expect(syncTokenStub.callCount).to.eq(3)
      const syncedTokens = syncTokenStub.getCalls().map(call => call.args[0].tokenAddress)
      expect(syncedTokens).to.have.members(['0xTokenA', '0xTokenB', '0xTokenC'])
      expect(syncTokenStub.getCalls().every(call => call.args[0].skipMetrics)).to.be.true
      expect(
        syncNativeStub.calledOnceWith({
          daoAddress: '0xDao',
          network: NetworksEnum.ethereumMainnet,
          skipMetrics: true,
        }),
      ).to.be.true
      expect(result?.tokenAddresses).to.have.members(['0xTokenA', '0xTokenB', '0xTokenC'])
    })

    it('excludes the zero address from the token loop (native is handled by syncNative)', async () => {
      sandbox.stub(Models.Transaction, 'distinct').resolves(['0x0000000000000000000000000000000000000000', '0xToken'])
      sandbox.stub(Models.Asset, 'distinct').resolves(['0x0000000000000000000000000000000000000000'])
      const syncTokenStub = sandbox.stub(DaoAssets, 'syncToken').resolves()
      const syncNativeStub = sandbox.stub(DaoAssets, 'syncNative').resolves()

      await DaoAssets.assets({ address: '0xDao', network: NetworksEnum.ethereumMainnet } as any)

      expect(syncTokenStub.calledOnce).to.be.true
      expect(syncTokenStub.firstCall.args[0].tokenAddress).to.eq('0xToken')
      expect(syncNativeStub.calledOnce).to.be.true
    })

    it('cleans native ERC20 aliases separately and syncs native only once', async () => {
      const nativeAlias = '0x000000000000000000000000000000000000800A'
      sandbox.stub(Web3Utils, 'parseAddress').returnsArg(0)
      sandbox.stub(Models.Transaction, 'distinct').resolves([nativeAlias, '0xToken'])
      sandbox.stub(Models.Asset, 'distinct').resolves([])
      const syncTokenStub = sandbox.stub(DaoAssets, 'syncToken').resolves()
      const applyStub = sandbox.stub(DaoAssets, '_applyTokenBalance').resolves()
      const syncNativeStub = sandbox.stub(DaoAssets, 'syncNative').resolves()

      await DaoAssets.assets({ address: '0xDao', network: NetworksEnum.zksyncMainnet } as any)

      expect(syncTokenStub.calledOnce).to.be.true
      expect(syncTokenStub.firstCall.args[0].tokenAddress).to.eq('0xToken')
      expect(applyStub.calledOnce).to.be.true
      expect(applyStub.firstCall.args[0]).to.include({
        daoAddress: '0xDao',
        tokenAddress: nativeAlias,
        network: NetworksEnum.zksyncMainnet,
        amount: '0',
        token: null,
      })
      expect(syncNativeStub.calledOnce).to.be.true
    })

    it('syncs only native when the dao has no known tokens', async () => {
      sandbox.stub(Models.Transaction, 'distinct').resolves([])
      sandbox.stub(Models.Asset, 'distinct').resolves([])
      const syncTokenStub = sandbox.stub(DaoAssets, 'syncToken').resolves()
      const syncNativeStub = sandbox.stub(DaoAssets, 'syncNative').resolves()

      await DaoAssets.assets({ address: '0xDao', network: NetworksEnum.ethereumMainnet } as any)

      expect(syncTokenStub.called).to.be.false
      expect(syncNativeStub.calledOnce).to.be.true
    })

    it('should log error when processing assets fails', async () => {
      const stubLogger = sandbox.stub(Logger, 'error')
      sandbox.stub(Models.Transaction, 'distinct').rejects(new Error('Test Error'))
      sandbox.stub(Models.Asset, 'distinct').rejects(new Error('Test Error'))

      await DaoAssets.assets({ address: '0xDao', network: NetworksEnum.ethereumMainnet } as any)

      expect(stubLogger.calledWithMatch('Error DaoAssets' as any)).to.be.true
    })
  })

  describe('rescan', () => {
    const holder = { address: '0xSafe' as const, network: NetworksEnum.ethereumMainnet }

    it('reports no failure when every balance is stored', async () => {
      sandbox.stub(Models.Transaction, 'distinct').resolves(['0xTokenA'])
      sandbox.stub(Models.Asset, 'distinct').resolves(['0xTokenB'])
      sandbox.stub(DaoAssets, 'syncToken').resolves(true)
      sandbox.stub(DaoAssets, 'syncNative').resolves(true)

      const result = await DaoAssets.rescan(holder)

      expect(result.tokenAddresses).to.have.members(['0xTokenA', '0xTokenB'])
      expect(result.failed).to.deep.equal([])
    })

    it('names each token whose balance was not stored, and the zero address for native', async () => {
      sandbox.stub(Models.Transaction, 'distinct').resolves(['0xTokenA', '0xTokenB', '0xTokenC'])
      sandbox.stub(Models.Asset, 'distinct').resolves([])
      sandbox
        .stub(DaoAssets, 'syncToken')
        .callsFake(async ({ tokenAddress }) => !['0xTokenA', '0xTokenC'].includes(tokenAddress))
      sandbox.stub(DaoAssets, 'syncNative').resolves(false)

      const result = await DaoAssets.rescan(holder)

      expect(result.failed).to.have.members(['0xTokenA', '0xTokenC', '0x0000000000000000000000000000000000000000'])
    })

    it('reads native even when a token read failed, so one rescan names every miss', async () => {
      sandbox.stub(Models.Transaction, 'distinct').resolves(['0xTokenA'])
      sandbox.stub(Models.Asset, 'distinct').resolves([])
      sandbox.stub(DaoAssets, 'syncToken').resolves(false)
      const syncNativeStub = sandbox.stub(DaoAssets, 'syncNative').resolves(true)

      const result = await DaoAssets.rescan(holder)

      expect(syncNativeStub.calledOnceWith({ daoAddress: '0xSafe', network: holder.network, skipMetrics: true })).to.be
        .true
      expect(result.failed).to.deep.equal(['0xTokenA'])
    })

    it('throws when the known tokens cannot be read, unlike assets', async () => {
      sandbox.stub(Models.Transaction, 'distinct').rejects(new Error('database down'))
      sandbox.stub(Models.Asset, 'distinct').resolves([])

      await expect(DaoAssets.rescan(holder)).to.be.rejectedWith('database down')
    })
  })
})
