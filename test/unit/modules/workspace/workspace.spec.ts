import SafeController from '@api/controllers/safe'
import WorkspaceController from '@api/controllers/workspace'
import MainRouter from '@api/routers'
import WorkspaceSchema from '@api/routers/schema/workspace'
import { Safe } from '@artifacts/Safe'
import config from '@config'
import { Models } from '@dbModels'
import RabbitMQHelper from '@helpers/rabbitMQ'
import ValidationSchema from '@helpers/validationSchema'
import logger from '@logger'
import ErrorMiddleware from '@middlewares/error'
import BottleneckModule from '@modules/bottleneck'
import ProviderModule from '@modules/provider'
import SafeChainReaderModule from '@modules/safe/safeChainReader'
import SafeReadRequestModule from '@modules/safe/safeReadRequest'
import SafeTransactionsModule from '@modules/safe/safeTransactions'
import SafeTxServiceModule from '@modules/safeTxService'
import WorkspaceAccountScope from '@modules/workspace/accountScope'
import WorkspacePendingTransactions from '@modules/workspace/pendingTransactions'
import { WORKSPACE_TODO_LIMIT } from '@modules/workspace/todo'
import { SafeGateway } from '@services/aragon-gateway/safe'
import { BaseGovernance, MemberGovernanceFactory } from '@src/governance'
import { DaoList } from '@test/mock/fakeDao'
import { ProposalList } from '@test/mock/fakeProposal'
import { fakeSettings } from '@test/mock/fakeSettings'
import { FakeToken } from '@test/mock/fakeToken'
import { FakeTransaction } from '@test/mock/fakeTransaction'
import { FakeVote } from '@test/mock/fakeVote'
import {
  EnumQueueName,
  ErrorKeyEnum,
  IPluginInterfaceType,
  IPluginStatus,
  type IQueueSafeRead,
  ISafeAccountSource,
  ISafeErrorCode,
  ISafeReadKind,
  ISafeRegistrationStatus,
  ISafeSource,
  ISafeTransactionState,
  ISettingStatus,
  ITransactionSide,
  ITransactionType,
  NetworksEnum,
  VotingBodyBrandIdentity,
} from '@types'
import { expect } from 'chai'
import { Interface, id } from 'ethers'
import Koa from 'koa'
import bodyParser from 'koa-bodyparser'
import * as sinon from 'sinon'
import supertest from 'supertest'

const ETH = NetworksEnum.ethereumMainnet
const BASE = NetworksEnum.baseMainnet
const A = '0x1111111111111111111111111111111111111111'
const B = '0x2222222222222222222222222222222222222222'
const TOKEN = '0x3333333333333333333333333333333333333333'
const MULTISIG = '0x8888888888888888888888888888888888888888'
const ZERO = '0x0000000000000000000000000000000000000000'
const SAFE_META = { source: ISafeSource.safeApi, fetchedAt: new Date().toISOString(), stale: false }
const SAFE_INFO = {
  address: B,
  owners: [A],
  threshold: 1,
  version: '1.4.1',
  nonce: '1',
  modules: [],
  guard: null,
  meta: SAFE_META,
}

const safeTx = (safeTxHash: string, nonce: string, submissionDate: string, from: string, to = TOKEN) => ({
  safeTxHash,
  nonce,
  from,
  to,
  value: '0',
  data: null,
  operation: 0,
  safeTxGas: '0',
  baseGas: '0',
  gasPrice: '0',
  gasToken: ZERO,
  refundReceiver: ZERO,
  confirmations: [],
  confirmationsRequired: 1,
  signatures: null,
  isExecuted: false,
  isSuccessful: null,
  submissionDate,
})
const SCOPE = [
  { network: ETH, address: A },
  { network: BASE, address: B },
]

const request = async (resource: 'assets' | 'transactions' | 'proposals', body: any) =>
  ValidationSchema.validateParams(WorkspaceSchema[resource], body)

async function addAsset(network: NetworksEnum, daoAddress: string, amount: string, tokenAddress = TOKEN) {
  await Models.Asset.create({ network, daoAddress, tokenAddress, amount })
}

async function addToken(network: NetworksEnum, address = TOKEN, decimals = 18, isSpam = false) {
  await Models.Token.create({ ...FakeToken, id: undefined, network, address, decimals, priceUsd: '2', isSpam })
}

async function addPending(account: (typeof SCOPE)[number], hash: string, nonce: string, overrides = {}) {
  await Models.SafeAccount.track(account.network, account.address)
  return Models.SafeTransaction.create({
    ...safeTx(hash, nonce, '2026-09-02T00:00:00Z', A),
    id: Models.SafeTransaction.buildId(account.network, account.address, hash),
    network: account.network,
    safeAddress: account.address,
    state: ISafeTransactionState.live,
    refreshedAt: new Date(),
    rawActions: [{ to: TOKEN, value: '0', data: '0x' }],
    ...overrides,
  })
}

const createApp = () => {
  const app = new Koa()
  app.use(ErrorMiddleware())
  app.use(bodyParser())
  const router = MainRouter.router()
  app.use(router.routes()).use(router.allowedMethods())
  return app
}

/** Both sync stamps: transfers crawled to the head and history backfilled, as a complete first sync leaves them. */
const markSynced = async (network: NetworksEnum, address: string) => {
  await Models.SafeAccount.markTransfersSynced(network, address as `0x${string}`, new Date())
  await Models.SafeAccount.markAssetsSynced(network, address as `0x${string}`, new Date())
  await Models.SafeAccount.markHistoryBackfilled(Models.SafeAccount.buildId(network, address), new Date())
}

describe('Module: Workspace', () => {
  let sandbox: sinon.SinonSandbox
  beforeEach(() => {
    sandbox = sinon.createSandbox()
    sandbox.stub(logger, 'verbose')
  })
  afterEach(() => sandbox.restore())

  it('normalizes duplicate addresses without collapsing networks', () => {
    const address = '0xd84C233A7D1578021d21E39785439bEdDB165F3D'
    expect(
      WorkspaceAccountScope.normalize([
        { network: ETH, address: address.toLowerCase() },
        { network: ETH, address },
        { network: BASE, address },
      ]),
    ).to.deep.equal([
      { network: ETH, address },
      { network: BASE, address },
    ])
  })

  it('requires a bounded explicit scope and validates body filters and pagination', async () => {
    for (const body of [
      {},
      { accounts: [{ network: 'invalid', address: A }] },
      { accounts: [{ network: ETH, address: 'bad' }] },
      { accounts: Array.from({ length: 101 }, () => SCOPE[0]) },
      { accounts: SCOPE, filters: { daoAddress: A } },
      { accounts: SCOPE, filters: { tokenAddress: TOKEN } },
      { accounts: SCOPE, pagination: { pageSize: 51 } },
      { accounts: SCOPE, pagination: { sort: '$where' } },
      { accounts: SCOPE, pagination: { page: 0 } },
      { accounts: SCOPE, pagination: { cursor: 'unsupported' } },
    ]) {
      await expect(request('assets', body)).to.be.rejectedWith('badParams')
    }
    const parsed = await request('assets', { accounts: [] })
    expect(parsed.filters.includeSpam).to.equal(false)
    expect(parsed.pagination).to.include({ page: 1, pageSize: 10, sort: 'amountUsd', order: 'desc' })
  })

  it('matches exact network/address pairs, groups balances, and keeps totals independent of paging', async () => {
    await addToken(ETH, TOKEN, 0)
    await addToken(BASE)
    await addAsset(ETH, A, '3')
    await addAsset(BASE, B, '5')
    // These cross-pairs must never leak into the selected workspace.
    await addAsset(ETH, B, '100')
    await addAsset(BASE, A, '100')

    const result = await WorkspaceController.getAssets(
      await request('assets', {
        accounts: [...SCOPE, SCOPE[0]],
        pagination: { pageSize: 1 },
      }),
    )
    expect(result.metadata).to.include({ totalRecords: 2, totalPages: 2, totalAmountUsd: '16' })
    expect(result.data[0]).to.include({ network: BASE, amount: '5', amountUsd: '10' })
    expect(result.data[0].allocations).to.deep.equal([{ account: SCOPE[1], amount: '5', amountUsd: '10' }])

    const page = await WorkspaceController.getAssets(
      await request('assets', {
        accounts: SCOPE,
        pagination: { pageSize: 1, page: 3 },
      }),
    )
    expect(page.data).to.deep.equal([])
    expect(page.metadata).to.include({ page: 3, totalRecords: 2, totalAmountUsd: '16' })
  })

  it('preserves account selection when filtering by token and excludes spam from totals', async () => {
    await addToken(ETH)
    await addToken(ETH, B, 18, true)
    await addAsset(ETH, A, '3')
    await addAsset(ETH, B, '5')
    await addAsset(ETH, A, '100', B)
    const accounts = [
      { network: ETH, address: A },
      { network: ETH, address: B },
    ]
    const result = await WorkspaceController.getAssets(
      await request('assets', {
        accounts,
        filters: { network: ETH, tokenAddress: TOKEN },
      }),
    )
    expect(result.data).to.have.length(1)
    expect(result.data[0].amount).to.equal('8')
    expect(result.data[0].allocations).to.have.length(2)
    expect(result.metadata.totalAmountUsd).to.equal('16')
    const all = await WorkspaceController.getAssets(await request('assets', { accounts }))
    expect(all.metadata).to.include({ totalAmountUsd: '16', spamCount: 1 })
  })

  it('does not replace an account restriction with a search filter', async () => {
    await addToken(ETH)
    await addAsset(ETH, A, '3')
    await addAsset(ETH, B, '50')
    const result = await WorkspaceController.getAssets(
      await request('assets', {
        accounts: [{ network: ETH, address: A }],
        pagination: { search: B },
      }),
    )
    expect(result.data).to.deep.equal([])
  })

  it('returns empty results for an explicit empty scope even when records exist', async () => {
    await addAsset(ETH, A, '3')
    await addPending(SCOPE[0], '0xaaa', '1')
    await Models.Transaction.create({ ...FakeTransaction, network: ETH, daoAddress: A })
    await Models.Proposal.create({ ...ProposalList[0], network: ETH, daoAddress: A })
    for (const [resource, method] of [
      ['assets', WorkspaceController.getAssets],
      ['transactions', WorkspaceController.getTransactions],
      ['proposals', WorkspaceController.getProposals],
    ] as const) {
      const result = await method(await request(resource, { accounts: [] }))
      expect(result.data).to.deep.equal([])
      expect(result.metadata.totalRecords).to.equal(0)
      expect(result.coverage).to.deep.equal([])
      expect(result.partial).to.equal(false)
    }
  })

  it('orders transaction activity across networks by time and retains stable record IDs', async () => {
    for (const [network, daoAddress, timestamp, block] of [
      [ETH, A, 100, 1000],
      [BASE, B, 200, 10],
      [ETH, B, 300, 2000],
    ] as const) {
      await Models.Transaction.create({
        ...FakeTransaction,
        network,
        daoAddress,
        blockTimestamp: timestamp,
        blockNumber: block,
      })
    }
    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: SCOPE }))
    expect(result.data.map((item: any) => item.blockTimestamp)).to.deep.equal([200, 100])
    expect(result.data.map((item: any) => item.account)).to.deep.equal([SCOPE[1], SCOPE[0]])
    expect(result.data.every((item: any) => typeof item.id === 'string')).to.equal(true)
    expect(result.metadata.totalRecords).to.equal(2)
  })

  it('marks internal transfers while preserving both account records', async () => {
    for (const daoAddress of [A, B]) {
      await Models.Transaction.create({ ...FakeTransaction, network: ETH, daoAddress, fromAddress: A, toAddress: B })
    }
    const result = await WorkspaceController.getTransactions(
      await request('transactions', {
        accounts: [
          { network: ETH, address: A },
          { network: ETH, address: B },
        ],
        filters: { network: ETH, tokenAddress: FakeTransaction.token.address },
      }),
    )
    expect(result.data).to.have.length(2)
    expect(result.data.every((item: any) => item.internal)).to.equal(true)
    const single = await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))
    expect(single.data[0].internal).to.equal(false)
  })

  it('puts pending rows first by numeric nonce then id across networks and keeps live rivals', async () => {
    const highNonce = await addPending(SCOPE[0], '0xaaa', '10')
    const rival = await addPending(SCOPE[1], '0xbbb', '2')
    const first = await addPending(SCOPE[1], '0xccc', '2', {
      submissionDate: '2026-09-02T00:00:00.999Z',
      confirmations: [{ owner: A }, { owner: B }],
      confirmationsRequired: 3,
    })
    await addPending({ network: ETH, address: B }, '0xddd', '0')
    await addPending({ network: BASE, address: A }, '0xeee', '0')
    const history = await Models.Transaction.create({ ...FakeTransaction, network: ETH, daoAddress: A })

    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: SCOPE }))
    expect(result.data.map(item => item.id)).to.deep.equal([first.id, rival.id, highNonce.id, history.id])
    expect(result.metadata.totalRecords).to.equal(4)
    expect(result.data[0]).to.include({
      status: 'pending',
      network: BASE,
      daoAddress: B,
      type: 'execution',
      side: 'execution',
      source: 'safe',
      fromAddress: A,
      toAddress: B,
      value: '0',
      amountUsd: '0',
      internal: false,
      transactionHash: null,
      blockNumber: null,
      blockTimestamp: null,
      transactionIndex: null,
      logIndex: null,
      isSuccessful: null,
      safeTxHash: '0xccc',
      nonce: '2',
      submittedAt: 1788307200,
      confirmations: 2,
      confirmationsRequired: 3,
      actionCount: 1,
    })
    expect(result.data[0].account).to.deep.equal(SCOPE[1])
    for (const key of [
      'rank',
      'pendingNonceLength',
      'pendingNonce',
      'rawActions',
      'actions',
      'data',
      'targets',
      'state',
    ]) {
      expect(result.data[0]).not.to.have.property(key)
    }
    expect(result.data[3]).not.to.have.property('status')
    const ascending = await WorkspaceController.getTransactions(
      await request('transactions', {
        accounts: SCOPE,
        pagination: { order: 'asc' },
      }),
    )
    expect(ascending.data.map(item => item.id)).to.deep.equal([rival.id, first.id, highNonce.id, history.id])
  })

  it('sorts pending nonces above int64 exactly in both history orders', async () => {
    const normal = await addPending(SCOPE[0], '0xaaa', '2')
    const higher = await addPending(SCOPE[0], '0xbbb', '9223372036854775809')
    const lower = await addPending(SCOPE[0], '0xccc', '9223372036854775808')

    for (const order of ['asc', 'desc']) {
      const result = await WorkspaceController.getTransactions(
        await request('transactions', {
          accounts: SCOPE,
          pagination: { order },
        }),
      )
      expect(result.data.map(item => item.id)).to.deep.equal([normal.id, lower.id, higher.id])
      expect(result.metadata.totalRecords).to.equal(3)
    }
  })

  for (const order of ['desc', 'asc']) {
    it(`pages pending by nonce then executed rows by time in ${order} order`, async () => {
      const pending: { id: string }[] = []
      for (const nonce of ['10', '2', '1']) pending.push(await addPending(SCOPE[0], `0x${nonce}`, nonce))
      const history: { id: string; nonce: string }[] = []
      for (const [timestamp, nonce] of [
        [100, '2'],
        [200, '10'],
        [300, '1'],
      ] as const) {
        history.push(
          await Models.Transaction.create({
            ...FakeTransaction,
            id: `history-${timestamp}`,
            network: ETH,
            daoAddress: A,
            blockTimestamp: timestamp,
            type: ITransactionType.execution,
            side: ITransactionSide.execution,
            source: 'safe',
            nonce,
          }),
        )
      }
      const expectedHistory = order === 'asc' ? history : history.reverse()
      const expected = [pending[2].id, pending[1].id, pending[0].id, ...expectedHistory.map(item => item.id)]
      const ids: string[] = []
      const executedNonces: (string | null | undefined)[] = []
      for (const page of [1, 2, 3, 4]) {
        const result = await WorkspaceController.getTransactions(
          await request('transactions', {
            accounts: SCOPE,
            pagination: { page, pageSize: 2, ...(order === 'asc' && { order }) },
          }),
        )
        expect(result.metadata).to.deep.equal({ page, pageSize: 2, totalPages: 3, totalRecords: 6 })
        expect(result.data.map(item => item.id)).to.deep.equal(expected.slice((page - 1) * 2, page * 2))
        ids.push(...result.data.map(item => item.id))
        executedNonces.push(...result.data.filter(item => item.status !== 'pending').map(item => item.nonce))
      }
      expect(ids).to.deep.equal(expected)
      expect(executedNonces).to.deep.equal(expectedHistory.map(item => item.nonce))
    })
  }

  it('hides settled Safe rows and returns the execution once', async () => {
    sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()
    for (const state of [
      ISafeTransactionState.executed,
      ISafeTransactionState.superseded,
      ISafeTransactionState.removed,
    ]) {
      await addPending(SCOPE[0], `0x${state}`, '1', { state })
    }
    const execution = await Models.Transaction.create({
      ...FakeTransaction,
      network: ETH,
      daoAddress: A,
      type: ITransactionType.execution,
      side: ITransactionSide.execution,
      safeTxHash: '0xexecuted',
      nonce: '12',
      source: 'safe',
      isSuccessful: true,
    })
    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: SCOPE }))
    expect(result.metadata.totalRecords).to.equal(1)
    expect(result.data.map(item => item.id)).to.deep.equal([execution.id])
    expect(result.data[0]).to.include({ safeTxHash: '0xexecuted', nonce: '12', isSuccessful: true })
    expect(result.data[0]).not.to.have.property('status')
  })

  it('filters pending rows by execution type and side and excludes token queries', async () => {
    const pending = await addPending(SCOPE[0], '0xaaa', '1')
    const execution = await Models.Transaction.create({
      ...FakeTransaction,
      network: ETH,
      daoAddress: A,
      type: ITransactionType.execution,
      side: ITransactionSide.execution,
    })
    const transfer = await Models.Transaction.create({ ...FakeTransaction, network: ETH, daoAddress: A })
    for (const [filters, expected] of [
      [{ type: 'erc20' }, [transfer.id]],
      [{ type: 'execution' }, [pending.id, execution.id]],
      [{ side: 'deposit' }, [transfer.id]],
      [{ side: 'execution' }, [pending.id, execution.id]],
      [{ network: ETH, tokenAddress: FakeTransaction.token.address }, [transfer.id, execution.id]],
    ] as const) {
      const result = await WorkspaceController.getTransactions(
        await request('transactions', { accounts: SCOPE, filters }),
      )
      expect(result.data.map(item => item.id)).to.deep.equal([...expected])
      expect(result.metadata.totalRecords).to.equal(expected.length)
    }
  })

  it('filters pending by network, proposer, Safe recipient and search within the selection', async () => {
    const eth = await addPending(SCOPE[0], '0xaaa123', '1', { from: B })
    const base = await addPending(SCOPE[1], '0xbbb123', '2')
    await addPending({ network: ETH, address: TOKEN }, '0xaaa456', '0', { from: B })
    for (const [filters, search, expected] of [
      [{ network: ETH }, undefined, [eth.id]],
      [{ fromAddress: B }, undefined, [eth.id]],
      [{ toAddress: B }, undefined, [base.id]],
      [{ toAddress: TOKEN }, undefined, []],
      [{}, '0xaaa', [eth.id]],
      [{}, B, [eth.id, base.id]],
      [{}, TOKEN, []],
    ] as const) {
      const result = await WorkspaceController.getTransactions(
        await request('transactions', {
          accounts: SCOPE,
          filters,
          pagination: { search },
        }),
      )
      expect(result.data.map(item => item.id)).to.deep.equal([...expected])
      expect(result.metadata.totalRecords).to.equal(expected.length)
    }
  })

  it('keeps pending when spam is excluded and keeps unknown proposer and submission time null', async () => {
    await addToken(ETH, FakeTransaction.token.address, 18, true)
    await Models.Transaction.create({ ...FakeTransaction, network: ETH, daoAddress: A })
    const pending = await addPending(SCOPE[0], '0xaaa', '1', { from: null, submissionDate: null })
    for (const includeSpam of [false, true]) {
      const result = await WorkspaceController.getTransactions(
        await request('transactions', {
          accounts: SCOPE,
          filters: { includeSpam },
        }),
      )
      expect(result.data[0]).to.include({ id: pending.id, fromAddress: null, submittedAt: null, confirmations: 0 })
      expect(result.metadata.totalRecords).to.equal(includeSpam ? 2 : 1)
    }
  })

  it('keeps a pending row whose submission date is not a date and leaves its submission time null', async () => {
    const pending = await addPending(SCOPE[0], '0xaaa', '1', { submissionDate: 'not a date' })

    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: SCOPE }))

    expect(result.data[0]).to.include({ id: pending.id, submittedAt: null })
    expect(result.metadata.totalRecords).to.equal(1)
  })

  it('returns no pending for an untracked Safe and never reads its live queue', async () => {
    const queue = sandbox.stub(SafeController, 'getQueue')
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage')
    await addPending(SCOPE[0], '0xaaa', '1')
    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[1]] }))
    expect(result.data).to.deep.equal([])
    expect(result.metadata.totalRecords).to.equal(0)
    expect(result.coverage).to.deep.equal([
      { account: SCOPE[1], resource: 'transactions', source: 'index', status: 'unverified' },
    ])
    expect(queue.called).to.equal(false)
    expect(send.called).to.equal(false)
  })

  it('hides stored pending rows after the last tracking source is removed', async () => {
    await addPending(SCOPE[0], '0xaaa', '1')
    await Models.SafeAccount.untrack(SCOPE[0].network, SCOPE[0].address)
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()

    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))

    expect(result.data).to.deep.equal([])
    expect(result.metadata.totalRecords).to.equal(0)
    expect(result.coverage).to.deep.equal([
      { account: SCOPE[0], resource: 'transactions', source: 'index', status: 'unverified' },
    ])
    expect(send.called).to.be.false
  })

  it('keeps the pending rows of an admin-registered Safe with no DAO body or process', async () => {
    sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()
    const pending = await addPending(SCOPE[0], '0xaaa', '1')

    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))

    expect(await Models.Plugin.countDocuments({ address: SCOPE[0].address })).to.equal(0)
    expect(result.data.map(item => item.id)).to.deep.equal([pending.id])
    // Its transfers are not indexed until the first transfer crawl reaches the head.
    expect(result.coverage[0]).to.include({ source: 'safe', status: 'unverified' })

    await markSynced(SCOPE[0].network, SCOPE[0].address)
    const synced = await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))
    expect(synced.coverage[0]).to.include({ source: 'safe', status: 'available' })
  })

  it('reports a registered Safe whose backfill stopped at the page cap as partial', async () => {
    sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()
    const { network, address } = SCOPE[0]
    const id = Models.SafeAccount.buildId(network, address)
    const transactions = async () =>
      (await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))).coverage[0]
    await Models.SafeAccount.track(network, address)

    // Truncated history does not lift a Safe whose transfers are still crawling out of `unverified`.
    await Models.SafeAccount.markHistoryBackfilled(id, new Date(), true)
    expect(await transactions()).to.include({ source: 'safe', status: 'unverified' })

    await Models.SafeAccount.markTransfersSynced(network, address, new Date())
    await Models.SafeAccount.markAssetsSynced(network, address, new Date())
    expect(await transactions()).to.include({ source: 'safe', status: 'partial' })
    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))
    expect(result.partial).to.equal(true)

    // The to-do list holds pending rows only, which the history cap does not cut.
    const todo = await WorkspacePendingTransactions.coverage([SCOPE[0]], { transfers: false })
    expect(todo.coverage[0]).to.include({ source: 'safe', status: 'available' })

    // A later backfill that reaches the end of the history makes it whole again.
    await Models.SafeAccount.markHistoryBackfilled(id, new Date(Date.now() + 1000), false)
    expect(await transactions()).to.include({ source: 'safe', status: 'available' })
  })

  it('keeps a pending Safe that belongs to an installed DAO process', async () => {
    const pending = await addPending(SCOPE[0], '0xaaa', '1')
    await Models.SafeAccount.untrack(SCOPE[0].network, SCOPE[0].address)
    await Models.Plugin.create({
      address: SCOPE[0].address,
      daoAddress: MULTISIG,
      network: SCOPE[0].network,
      transactionHash: `0x${'d'.repeat(64)}`,
      blockNumber: 1,
      interfaceType: IPluginInterfaceType.safe,
      status: IPluginStatus.installed,
      isSupported: true,
    })

    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))

    expect(result.data.map(item => item.id)).to.deep.equal([pending.id])
    // A DAO's Safe keeps the status it always had, from its pending queue, synced transfers or not.
    expect(result.coverage[0]).to.include({ source: 'safe', status: 'available' })

    // Registered by a workspace, its queue fresh and its first transfer crawl still running: still
    // available, marked stale until the transfers reach the head - and that queues no queue pull.
    const id = Models.SafeAccount.buildId(SCOPE[0].network, SCOPE[0].address)
    await Models.SafeAccount.updateOne(
      { id },
      { $set: { tracked: true, blocked: false, queueFetchedAt: new Date(), queueComplete: true } },
    )
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()
    const read = async () =>
      (await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))).coverage[0]

    expect(await read()).to.deep.equal({
      account: SCOPE[0],
      resource: 'transactions',
      source: 'safe',
      status: 'available',
      stale: true,
    })
    expect(send.called).to.be.false

    await markSynced(SCOPE[0].network, SCOPE[0].address)
    expect(await read()).to.deep.equal({
      account: SCOPE[0],
      resource: 'transactions',
      source: 'safe',
      status: 'available',
    })
  })

  it('reports a Safe process on citrea as unsupported without queuing a refresh', async () => {
    const account = { network: NetworksEnum.citreaMainnet, address: A }
    await Models.Plugin.create({
      address: account.address,
      daoAddress: MULTISIG,
      network: account.network,
      transactionHash: `0x${'d'.repeat(64)}`,
      blockNumber: 1,
      interfaceType: IPluginInterfaceType.safe,
      status: IPluginStatus.installed,
      isSupported: true,
    })
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()

    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: [account] }))

    expect(result.coverage).to.deep.equal([
      { account, resource: 'transactions', source: 'safe', status: 'unsupported' },
    ])
    expect(send.called).to.be.false
  })

  it('does not refresh a recent partial Safe on repeated reads', async () => {
    await Models.SafeAccount.create({
      id: Models.SafeAccount.buildId(SCOPE[0].network, SCOPE[0].address),
      network: SCOPE[0].network,
      safeAddress: SCOPE[0].address,
      tracked: true,
      queueFetchedAt: new Date(),
      queueComplete: false,
      transfersSyncedAt: new Date(),
      historyBackfilledAt: new Date(),
    })
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()

    for (let i = 0; i < 2; i++) {
      const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))
      expect(result.coverage[0]).to.include({ source: 'safe', status: 'partial' })
      expect(result.coverage[0]).not.to.have.property('stale')
    }
    expect(send.called).to.be.false
  })

  it('shows Safe coverage from the stored queue freshness', async () => {
    const C = { network: ETH, address: TOKEN }
    const D = { network: BASE, address: A }
    const dao = { network: ETH, address: MULTISIG }
    await Models.Dao.create({
      ...DaoList[0],
      id: undefined,
      network: dao.network,
      address: dao.address,
      creatorAddress: B,
    })
    const E = { network: BASE, address: TOKEN }
    // Every Safe but E has its transfers indexed, so only the queue decides their coverage.
    const transfersSyncedAt = new Date()
    await Models.SafeAccount.create([
      {
        id: Models.SafeAccount.buildId(SCOPE[0].network, SCOPE[0].address),
        tracked: true,
        network: SCOPE[0].network,
        safeAddress: SCOPE[0].address,
        queueFetchedAt: new Date(),
        queueComplete: true,
        transfersSyncedAt,
        historyBackfilledAt: transfersSyncedAt,
      },
      {
        id: Models.SafeAccount.buildId(SCOPE[1].network, SCOPE[1].address),
        tracked: true,
        network: SCOPE[1].network,
        safeAddress: SCOPE[1].address,
        queueFetchedAt: new Date(),
        queueComplete: false,
        transfersSyncedAt,
        historyBackfilledAt: transfersSyncedAt,
      },
      {
        id: Models.SafeAccount.buildId(C.network, C.address),
        tracked: true,
        network: C.network,
        safeAddress: C.address,
        queueFetchedAt: new Date(Date.now() - config.SAFE_API.QUEUE_STALE_WINDOW - 1000),
        queueComplete: true,
        transfersSyncedAt,
        historyBackfilledAt: transfersSyncedAt,
      },
      {
        id: Models.SafeAccount.buildId(D.network, D.address),
        tracked: true,
        network: D.network,
        safeAddress: D.address,
        transfersSyncedAt,
        historyBackfilledAt: transfersSyncedAt,
      },
      {
        id: Models.SafeAccount.buildId(E.network, E.address),
        tracked: true,
        network: E.network,
        safeAddress: E.address,
        queueFetchedAt: new Date(),
        queueComplete: false,
      },
    ])
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()

    const result = await WorkspaceController.getTransactions(
      await request('transactions', { accounts: [...SCOPE, C, D, E, dao, { network: ETH, address: B }] }),
    )

    expect(result.coverage).to.deep.equal([
      { account: SCOPE[0], resource: 'transactions', source: 'safe', status: 'available' },
      { account: SCOPE[1], resource: 'transactions', source: 'safe', status: 'partial' },
      { account: C, resource: 'transactions', source: 'safe', status: 'available', stale: true },
      { account: D, resource: 'transactions', source: 'safe', status: 'available', stale: true },
      { account: E, resource: 'transactions', source: 'safe', status: 'unverified' },
      { account: dao, resource: 'transactions', source: 'index', status: 'available' },
      { account: { network: ETH, address: B }, resource: 'transactions', source: 'index', status: 'unverified' },
    ])
    expect(result.partial).to.equal(true)
    expect(send.callCount).to.equal(2)
  })

  it('queues one refresh per stale Safe and skips fresh and unknown addresses', async () => {
    const stale = { network: ETH, address: B }
    await Models.SafeAccount.create([
      {
        id: Models.SafeAccount.buildId(SCOPE[0].network, SCOPE[0].address),
        tracked: true,
        network: SCOPE[0].network,
        safeAddress: SCOPE[0].address,
        queueFetchedAt: new Date(),
        queueComplete: true,
      },
      {
        id: Models.SafeAccount.buildId(stale.network, stale.address),
        tracked: true,
        network: stale.network,
        safeAddress: stale.address,
      },
    ])
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()

    await WorkspaceController.getTransactions(
      await request('transactions', { accounts: [SCOPE[0], stale, stale, SCOPE[1]] }),
    )

    expect(
      send.calledOnceWithExactly(EnumQueueName.safeRefresh, {
        id: `safe-refresh-${stale.network}-${stale.address}`,
        params: stale,
      }),
    ).to.equal(true)
  })

  it('keeps the transactions response when a Safe refresh cannot be queued', async () => {
    await Models.SafeAccount.create({
      id: Models.SafeAccount.buildId(SCOPE[0].network, SCOPE[0].address),
      tracked: true,
      network: SCOPE[0].network,
      safeAddress: SCOPE[0].address,
      transfersSyncedAt: new Date(),
      historyBackfilledAt: new Date(),
    })
    sandbox.stub(RabbitMQHelper, 'sendMessage').rejects(new Error('queue unavailable'))
    const warn = sandbox.stub(logger, 'warn')

    const result = await WorkspaceController.getTransactions(await request('transactions', { accounts: [SCOPE[0]] }))

    expect(result.data).to.deep.equal([])
    expect(result.coverage).to.deep.equal([
      { account: SCOPE[0], resource: 'transactions', source: 'safe', status: 'available', stale: true },
    ])
    expect(warn.calledOnceWith('Unable to queue the Safe pull' as any)).to.equal(true)
  })

  it('lists a newly proposed hash immediately after syncing it while the Safe queue is fresh', async () => {
    const { network, address } = SCOPE[0]
    const id = Models.SafeAccount.buildId(network, address)
    const safeTxHash = `0x${'a'.repeat(64)}`
    const queueFetchedAt = new Date()
    await Models.SafeAccount.create({
      id,
      network,
      safeAddress: address,
      tracked: true,
      queueFetchedAt,
      queueComplete: true,
    })
    sandbox.stub(SafeChainReaderModule, 'readNonce').resolves('0')
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()
    send.withArgs(EnumQueueName.safeRead).callsFake(async (_, job) => SafeGateway.read(job.params))
    const upstreamTransaction = {
      ...safeTx(safeTxHash, '1', '2026-09-02T00:00:00Z', A),
      safe: address,
      proposer: A,
    }
    const get = sandbox.stub(SafeTxServiceModule, 'get').resolves(upstreamTransaction)
    const api = supertest(createApp().callback())
    const list = () => api.post('/v2/workspaces/query/transactions').send({ accounts: [SCOPE[0]] })
    const sync = () => api.post(`/v2/safe/${network}/${address}/transactions/${safeTxHash}/sync`)

    expect((await list()).body.data).to.deep.equal([])
    expect(send.called).to.equal(false)
    const result = await sync()
    expect(result.status).to.equal(204)
    expect(result.headers['cache-control']).to.equal('no-store')
    expect((await list()).body.data[0]).to.include({ safeTxHash, confirmations: 0 })

    get.resolves({
      ...upstreamTransaction,
      confirmations: [{ owner: A, signature: '0x1234', submissionDate: new Date().toISOString() }],
    })
    expect((await sync()).status).to.equal(204)
    const afterConfirmation = await list()
    expect(afterConfirmation.body.data).to.have.length(1)
    expect(afterConfirmation.body.data[0]).to.include({ safeTxHash, confirmations: 1 })
    expect((await Models.SafeAccount.findOne({ id }))?.queueFetchedAt).to.deep.equal(queueFetchedAt)
    expect(send.calledWith(EnumQueueName.safeRefresh)).to.equal(false)
    expect(get.alwaysCalledWith(network, `/v2/multisig-transactions/${safeTxHash}/`)).to.equal(true)
  })

  /** A tracked Safe whose queue was just pulled, so listing it queues no refresh, and a gateway answering syncs. */
  async function setUpFreshSafeSync(safeTxHash: string) {
    const { network, address } = SCOPE[0]
    await Models.SafeAccount.create({
      id: Models.SafeAccount.buildId(network, address),
      network,
      safeAddress: address,
      tracked: true,
      queueFetchedAt: new Date(),
      queueComplete: true,
    })
    sandbox.stub(SafeChainReaderModule, 'readNonce').resolves('0')
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()
    send.withArgs(EnumQueueName.safeRead).callsFake(async (_, job) => SafeGateway.read(job.params))
    sandbox
      .stub(SafeTxServiceModule, 'get')
      .resolves({ ...safeTx(safeTxHash, '1', '2026-09-02T00:00:00Z', A), safe: address, proposer: A })
    const api = supertest(createApp().callback())

    return {
      list: () => api.post('/v2/workspaces/query/transactions').send({ accounts: [SCOPE[0]] }),
      sync: () => api.post(`/v2/safe/${network}/${address}/transactions/${safeTxHash}/sync`),
    }
  }

  it('keeps listing a synced hash when an older complete queue page that omits it is written afterwards', async () => {
    const { network, address } = SCOPE[0]
    const safeTxHash = `0x${'a'.repeat(64)}`
    const { list, sync } = await setUpFreshSafeSync(safeTxHash)
    const pulledBeforeSync = Date.now() - 1000

    expect((await sync()).status).to.equal(204)
    await SafeTransactionsModule.reconcileQueue(network, address, [], pulledBeforeSync, true)

    expect((await list()).body.data.map((row: { safeTxHash: string }) => row.safeTxHash)).to.deep.equal([safeTxHash])
  })

  it('lists a removed hash again once it is proposed and synced again', async () => {
    const safeTxHash = `0x${'a'.repeat(64)}`
    const { list, sync } = await setUpFreshSafeSync(safeTxHash)
    await addPending(SCOPE[0], safeTxHash, '1', {
      state: ISafeTransactionState.removed,
      refreshedAt: new Date(Date.now() - 60_000),
    })
    expect((await list()).body.data).to.deep.equal([])

    expect((await sync()).status).to.equal(204)

    expect((await list()).body.data.map((row: { safeTxHash: string }) => row.safeTxHash)).to.deep.equal([safeTxHash])
  })

  it('rejects untracked Safes and enforces the caller limit before sending a sync to the gateway', async () => {
    const { network, address } = SCOPE[0]
    const safeTxHash = `0x${'a'.repeat(64)}`
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves({ synced: true })
    sandbox.stub(config.SAFE_API, 'SYNC_PER_CALLER_PER_HOUR').value(1)
    const api = supertest(createApp().callback())
    const sync = (caller: string) =>
      api.post(`/v2/safe/${network}/${address}/transactions/${safeTxHash}/sync`).set('x-vercel-forwarded-for', caller)

    expect((await sync('192.0.2.1')).status).to.equal(404)
    expect(send.called).to.equal(false)
    await Models.SafeAccount.track(network, address)
    expect((await sync('192.0.2.1')).status).to.equal(204)
    expect((await sync('192.0.2.1')).status).to.equal(429)
    expect((await sync('192.0.2.2')).status).to.equal(204)
    expect(send.callCount).to.equal(2)
  })

  it('keeps proposal filters scoped without reading Safes', async () => {
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    await Models.Setting.create({
      ...fakeSettings,
      id: 'spp-setting',
      network: ETH,
      daoAddress: A,
      pluginAddress: TOKEN,
      status: ISettingStatus.active,
      stages: [
        {
          stageIndex: 0,
          plugins: [{ address: '0x5555555555555555555555555555555555555555', brandId: VotingBodyBrandIdentity.SAFE }],
        },
      ],
    })
    for (const [network, daoAddress, index, executed] of [
      [ETH, A, '0', false],
      [BASE, B, '1', false],
      [ETH, B, '2', false],
      [ETH, A, '3', true],
    ] as const) {
      await Models.Proposal.create({
        ...ProposalList[0],
        id: undefined,
        network,
        daoAddress,
        proposalIndex: index,
        executed: { ...ProposalList[0].executed, status: executed },
      })
    }
    const readQueue = sandbox.stub(SafeController, 'getQueue')
    const sendMessage = sandbox.stub(RabbitMQHelper, 'sendMessage')
    const result = await WorkspaceController.getProposals(
      await request('proposals', {
        accounts: SCOPE,
        filters: { isExecuted: false, creatorAddress: ProposalList[0].creatorAddress },
      }),
    )
    expect(result.metadata.totalRecords).to.equal(2)
    expect(result.data.every((item: any) => item.executed.status === false)).to.equal(true)
    expect(result).not.to.have.property('pending')
    expect(result.coverage).to.deep.equal([
      { account: SCOPE[0], resource: 'proposals', source: 'index', status: 'available' },
      { account: SCOPE[1], resource: 'proposals', source: 'index', status: 'unverified' },
    ])
    expect(result.partial).to.equal(true)
    expect(readQueue.called).to.equal(false)
    expect(sendMessage.called).to.equal(false)
  })

  it('reads a governance member source up to its cap and reports the rest as partial', async () => {
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    const plugin = {
      network: ETH,
      address: TOKEN,
      daoAddress: A,
      interfaceType: 'multisig',
      isBody: true,
      tokenAddress: null,
    }
    sandbox.stub(Models.Plugin, 'find').returns({ lean: sandbox.stub().resolves([plugin]) } as any)
    const findMembers = sandbox.stub().callsFake(async ({ paginationParams }: any) => ({
      data: [{ address: `0x${String(paginationParams.page).padStart(40, '0')}` }],
      metadata: { page: paginationParams.page, pageSize: 50, totalPages: 25, totalRecords: 25 },
    }))
    sandbox.stub(MemberGovernanceFactory, 'createFromPlugin').returns({ findAndPaginateMembers: findMembers } as any)

    const result = await WorkspaceController.getMembers(
      await ValidationSchema.validateParams(WorkspaceSchema.members, {
        accounts: [SCOPE[0]],
        pagination: { pageSize: 50 },
      }),
    )
    expect(findMembers.callCount).to.equal(20)
    expect(result.metadata.totalRecords).to.equal(20)
    expect(result.coverage[0]).to.include({ status: 'partial' })
    expect(result.partial).to.equal(true)
  })

  it('reports unverified coverage without treating missing index data as a known empty portfolio', async () => {
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    const result = await WorkspaceController.getAssets(await request('assets', { accounts: SCOPE }))
    expect(result.coverage.map(item => item.status)).to.deep.equal(['available', 'unverified'])
    expect(result.partial).to.equal(true)
    const filtered = await WorkspaceController.getAssets(
      await request('assets', {
        accounts: SCOPE,
        filters: { network: ETH },
      }),
    )
    expect(filtered.coverage).to.have.length(1)
    expect(filtered.partial).to.equal(false)
  })

  it('reports a registered Safe complete for assets once its balances are stored, and for transactions once its history is backfilled too', async () => {
    const safe = SCOPE[1]
    const send = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves()
    const read = async () => ({
      assets: (await WorkspaceController.getAssets(await request('assets', { accounts: [safe] }))).coverage[0],
      transactions: (await WorkspaceController.getTransactions(await request('transactions', { accounts: [safe] })))
        .coverage[0],
      proposals: (await WorkspaceController.getProposals(await request('proposals', { accounts: [safe] }))).coverage[0],
    })

    await Models.SafeAccount.claim(safe.network, safe.address, new Date())
    await Models.SafeAccount.stamp(
      Models.SafeAccount.buildId(safe.network, safe.address),
      'queueFetchedAt',
      Date.now(),
      {
        queueComplete: true,
      },
    )
    const before = await read()
    expect(before.assets).to.include({ source: 'index', status: 'unverified' })
    expect(before.transactions).to.include({ source: 'safe', status: 'unverified' })
    expect(before.proposals).to.include({ source: 'index', status: 'unverified' })

    // Transfers crawled, balances not all stored yet: the asset list may miss tokens or undercount.
    await Models.SafeAccount.markTransfersSynced(safe.network, safe.address, new Date())
    expect((await read()).assets).to.include({ source: 'index', status: 'unverified' })

    // Balances stored, backfill not completed: older native withdraws may be missing. The queue
    // itself is fresh, so no queue pull is queued either.
    await Models.SafeAccount.markAssetsSynced(safe.network, safe.address, new Date())
    const transfersOnly = await read()
    expect(transfersOnly.assets).to.include({ source: 'index', status: 'available' })
    expect(transfersOnly.transactions).to.deep.equal({
      account: safe,
      resource: 'transactions',
      source: 'safe',
      status: 'unverified',
    })
    expect(send.called).to.be.false

    await Models.SafeAccount.markHistoryBackfilled(Models.SafeAccount.buildId(safe.network, safe.address), new Date())
    const after = await read()
    expect(after.assets).to.include({ source: 'index', status: 'available' })
    expect(after.transactions).to.deep.equal({
      account: safe,
      resource: 'transactions',
      source: 'safe',
      status: 'available',
    })
    // A Safe has no indexed proposals, so it never claims a complete proposal list.
    expect(after.proposals).to.include({ source: 'index', status: 'unverified' })

    // An admin removal ends the claim: the stored rows stop updating.
    await Models.SafeAccount.untrack(safe.network, safe.address)
    expect((await read()).assets).to.include({ status: 'unverified' })
  })

  it('marks registered Safes in the account details and indexes their assets once their balances are stored', async () => {
    const other = { network: ETH, address: TOKEN }
    const address = SCOPE[1].address as `0x${string}`
    sandbox.stub(SafeController, 'getInfo').resolves(SAFE_INFO)
    await Models.SafeAccount.claim(SCOPE[1].network, address, new Date())
    const read = async () => (await WorkspaceController.getAccounts({ accounts: [SCOPE[1], other] })).data

    const pending = await read()
    expect(pending[0]).to.include({ type: 'safe', tracked: true, assetsIndexed: false, indexed: false })
    expect(pending[1]).to.include({ type: 'safe', tracked: false, assetsIndexed: false, indexed: false })
    // Transfers reaching the head says nothing about the balances, so there is no flag for it.
    expect(pending[0]).not.to.have.property('transfersIndexed')

    // Transfers synced, balances still landing: neither the assets nor the transactions are complete.
    await Models.SafeAccount.markTransfersSynced(SCOPE[1].network, address, new Date())
    expect((await read())[0]).to.include({ tracked: true, assetsIndexed: false, indexed: false })

    // Balances stored, history backfill still due: the assets are complete, the transactions are not.
    await Models.SafeAccount.markAssetsSynced(SCOPE[1].network, address, new Date())
    expect((await read())[0]).to.include({ tracked: true, assetsIndexed: true, indexed: false })

    await markSynced(SCOPE[1].network, address)
    expect((await read())[0]).to.include({ tracked: true, assetsIndexed: true, indexed: true })
  })

  it('indexes the transactions of a Safe whose balances are not all stored', async () => {
    const address = SCOPE[1].address as `0x${string}`
    sandbox.stub(SafeController, 'getInfo').resolves(SAFE_INFO)
    await Models.SafeAccount.claim(SCOPE[1].network, address, new Date())
    await Models.SafeAccount.markTransfersSynced(SCOPE[1].network, address, new Date())
    await Models.SafeAccount.markHistoryBackfilled(Models.SafeAccount.buildId(SCOPE[1].network, address), new Date())

    const { data } = await WorkspaceController.getAccounts({ accounts: [SCOPE[1]] })

    // A balance read that keeps failing holds back the assets only.
    expect(data[0]).to.include({ tracked: true, assetsIndexed: false, indexed: true })
  })

  describe('track', () => {
    const route = '/v2/workspaces/track'
    let send: sinon.SinonStub

    beforeEach(() => {
      send = sandbox.stub(RabbitMQHelper, 'sendMessage').callsFake(async queue => {
        if (queue === EnumQueueName.safeRead) return SAFE_INFO
        return undefined
      })
    })

    it('registers each new Safe once, in request order, and answers DAOs and tracked Safes as they are', async () => {
      const tracked = { network: ETH, address: TOKEN }
      await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
      await Models.SafeAccount.track(tracked.network, tracked.address)
      await markSynced(tracked.network, tracked.address)
      const client = supertest(createApp().callback())

      const response = await client
        .post(route)
        .send({ accounts: [SCOPE[1], SCOPE[0], tracked, { ...SCOPE[1], address: SCOPE[1].address.toLowerCase() }] })

      expect(response.status).to.equal(200)
      expect(response.headers['cache-control']).to.equal('no-store')
      expect(response.body).to.deep.equal({
        data: [
          { ...SCOPE[1], status: ISafeRegistrationStatus.registered },
          { ...SCOPE[0], status: ISafeRegistrationStatus.dao },
          { ...tracked, status: ISafeRegistrationStatus.tracked },
        ],
      })
      expect(send.getCalls().filter(call => call.args[0] === EnumQueueName.safeTrack)).to.have.length(1)
      expect(await Models.SafeAccount.findTracked(SCOPE[1].network, SCOPE[1].address)).to.include({
        source: ISafeAccountSource.workspace,
      })

      const again = await client.post(route).send({ accounts: [SCOPE[1]] })
      expect(again.body.data[0].status).to.equal(ISafeRegistrationStatus.tracked)
      expect(send.getCalls().filter(call => call.args[0] === EnumQueueName.safeTrack)).to.have.length(1)
    })

    it('rejects a request it cannot read', async () => {
      const client = supertest(createApp().callback())
      const accounts = (count: number) => Array.from({ length: count }, () => SCOPE[1])

      expect((await client.post(route).send({ accounts: accounts(100) })).status).to.equal(200)
      for (const body of [
        {},
        { accounts: accounts(101) },
        { accounts: [{ network: ETH, address: '0x123' }] },
        { accounts: [{ network: 'unknown', address: A }] },
        { accounts: [], unexpected: true },
      ]) {
        expect((await client.post(route).send(body)).status).to.equal(400)
      }
      expect((await client.post(`${route}?page=1`).send({ accounts: [] })).status).to.equal(400)
      expect((await client.get(route)).status).to.equal(405)
    })
  })

  it('uses indexed DAOs and the existing Safe controller to resolve account details', async () => {
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    const safe = {
      address: B,
      owners: [A],
      threshold: 1,
      version: '1.4.1',
      nonce: '1',
      modules: [],
      guard: null,
      meta: { source: ISafeSource.chain, fetchedAt: new Date().toISOString(), stale: false },
    }
    const readSafe = sandbox.stub(SafeController, 'getInfo').resolves(safe)
    const result = await WorkspaceController.getAccounts({ accounts: [...SCOPE, SCOPE[1]] })
    expect(result.data.map(item => item.type)).to.deep.equal(['dao', 'safe'])
    expect(result.data[1]).to.include({ indexed: false, safe })
    expect(readSafe.calledOnceWithExactly(BASE, B)).to.equal(true)
  })

  for (const [code, status] of [
    [ISafeErrorCode.unsupportedChain, 501],
    [ISafeErrorCode.rateLimited, 429],
    [ISafeErrorCode.notConfigured, 503],
    [ISafeErrorCode.invalidResponse, 502],
    [ISafeErrorCode.connectionError, 502],
    [ISafeErrorCode.notFound, 404],
    [ISafeErrorCode.upstreamError, 502],
  ] as const) {
    it(`keeps the other accounts when a Safe read returns ${code}`, async () => {
      const failed = { network: ETH, address: TOKEN }
      await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
      const sendMessage = sandbox.stub(RabbitMQHelper, 'sendMessage').callsFake(async (_queue, message) => {
        const address = (message as { params: { address: string } }).params.address
        if (address === B) return SAFE_INFO
        return {
          safeError: {
            code,
            error: 'Safe read failed',
            status,
            retryAfter: code === ISafeErrorCode.rateLimited ? 30 : undefined,
          },
        }
      })
      const response = await supertest(createApp().callback())
        .post('/v2/workspaces/query/accounts')
        .send({ accounts: [failed, SCOPE[0], SCOPE[1], failed] })

      expect(response.status).to.equal(200)
      expect(response.body.data.map((item: any) => ({ network: item.network, address: item.address }))).to.deep.equal([
        failed,
        SCOPE[0],
        SCOPE[1],
      ])
      expect(response.body.data.map((item: any) => item.type)).to.deep.equal(['unknown', 'dao', 'safe'])
      expect(response.body.data.map((item: any) => item.status)).to.deep.equal([
        [ISafeErrorCode.notFound, ISafeErrorCode.unsupportedChain].includes(code) ? 'unsupported' : 'unavailable',
        'available',
        'available',
      ])
      expect(response.body.data[0].error).to.deep.equal({
        code,
        ...(code === ISafeErrorCode.rateLimited && { retryAfter: 30 }),
      })
      expect(response.body.data[1]).to.include({ indexed: true, name: DaoList[0].name })
      expect(response.body.data[2]).to.include({ indexed: false })
      expect(response.body.data[2].safe).to.deep.equal(SAFE_INFO)
      expect(sendMessage.callCount).to.equal(2)
      expect(sendMessage.firstCall.args[0]).to.equal('safe.read')
      expect((sendMessage.firstCall.args[1] as { params: { kind: string } }).params.kind).to.equal(ISafeReadKind.info)
    })
  }

  it('keeps an account when the Safe read times out', async () => {
    const sendMessage = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves(null)
    const response = await supertest(createApp().callback())
      .post('/v2/workspaces/query/accounts')
      .send({ accounts: [SCOPE[1]] })
    expect(response.status).to.equal(200)
    expect(response.body.data[0]).to.include({ type: 'unknown', status: 'unavailable', indexed: false })
    expect(response.body.data[0].error).to.deep.equal({ code: ISafeErrorCode.connectionError })
    expect(sendMessage.calledOnce).to.equal(true)
  })

  it('keeps a non-Safe as unsupported and an RPC failure as unavailable', async () => {
    sandbox.stub(logger, 'warn')
    const getCode = sandbox.stub().callsFake(async (address: string) => {
      if (address === TOKEN) return '0x6370a08231'
      throw new Error('RPC down')
    })
    sandbox.stub(ProviderModule, 'getAnyRpcProvider').returns({ getCode } as never)
    sandbox.stub(BottleneckModule, 'getNodeLimiter').returns({ schedule: (fn: () => unknown) => fn() } as never)
    const sendMessage = sandbox
      .stub(RabbitMQHelper, 'sendMessage')
      .callsFake(async (_queue, message) => SafeGateway.read((message as { params: IQueueSafeRead }).params))

    const response = await supertest(createApp().callback())
      .post('/v2/workspaces/query/accounts')
      .send({ accounts: [{ network: ETH, address: TOKEN }, SCOPE[1]] })

    expect(response.status).to.equal(200)
    expect(response.body.data.map((item: any) => item.status)).to.deep.equal(['unsupported', 'unavailable'])
    expect(response.body.data.map((item: any) => item.error.code)).to.deep.equal([
      ISafeErrorCode.notFound,
      ISafeErrorCode.connectionError,
    ])
    expect(sendMessage.callCount).to.equal(2)
    expect(getCode.callCount).to.equal(2)
  })

  it('keeps a Safe available for retry when getOwners hits an RPC error', async () => {
    sandbox.stub(logger, 'warn')
    const getCode = sandbox.stub().resolves(`0x6000${id('masterCopy()').slice(2, 10)}`)
    const call = sandbox.stub().rejects(
      Object.assign(new Error('missing revert data'), {
        code: 'CALL_EXCEPTION',
        data: null,
        info: { error: { code: -32000, message: 'header not found' } },
      }),
    )
    sandbox.stub(ProviderModule, 'getAnyRpcProvider').returns({ getCode, call } as never)
    sandbox.stub(BottleneckModule, 'getNodeLimiter').returns({ schedule: (fn: () => unknown) => fn() } as never)
    const sendMessage = sandbox
      .stub(RabbitMQHelper, 'sendMessage')
      .callsFake(async (_queue, message) => SafeGateway.read((message as { params: IQueueSafeRead }).params))

    const response = await supertest(createApp().callback())
      .post('/v2/workspaces/query/accounts')
      .send({ accounts: [{ network: ETH, address: TOKEN }] })

    expect(response.status).to.equal(200)
    expect(response.body.data[0]).to.include({ status: 'unavailable' })
    expect(response.body.data[0].error.code).to.equal(ISafeErrorCode.connectionError)
    expect(sendMessage.calledOnce).to.be.true
    expect(call.calledOnce).to.be.true
    expect(await Models.SafeCache.findOne({ id: Models.SafeCache.infoNotFoundKey(ETH, TOKEN) })).to.be.null
  })

  it('skips the queue for a cached miss and reads a Safe after the miss expires', async () => {
    sandbox.stub(logger, 'info')
    const start = Date.now()
    const clock = sandbox.useFakeTimers({ now: start, toFake: ['Date'] })
    const safeInterface = new Interface(Safe.abi)
    let deployed = false
    const getCode = sandbox.stub().callsFake(async () => (deployed ? `0x6000${id('masterCopy()').slice(2, 10)}` : '0x'))
    const call = sandbox.stub().callsFake(async ({ data }: { data: string }) => {
      const fragment = safeInterface.getFunction(data.slice(0, 10))
      if (!fragment) throw new Error('unknown Safe call')
      const answers: Record<string, unknown[]> = {
        getOwners: [[A]],
        getThreshold: [1n],
        nonce: [1n],
        VERSION: ['1.4.1'],
        getModulesPaginated: [[], ZERO],
      }
      return safeInterface.encodeFunctionResult(fragment, answers[fragment.name])
    })
    sandbox.stub(ProviderModule, 'getAnyRpcProvider').returns({
      getCode,
      call,
      getStorage: sandbox.stub().resolves(`0x${'0'.repeat(64)}`),
    } as never)
    sandbox.stub(BottleneckModule, 'getNodeLimiter').returns({ schedule: (fn: () => unknown) => fn() } as never)
    const sendMessage = sandbox
      .stub(RabbitMQHelper, 'sendMessage')
      .callsFake(async (_queue, message) => SafeGateway.read((message as { params: IQueueSafeRead }).params))
    const client = supertest(createApp().callback())
    const accounts = [{ network: ETH, address: TOKEN }]

    const first = await client.post('/v2/workspaces/query/accounts').send({ accounts })
    expect(first.status).to.equal(200)
    expect(first.body.data[0].status).to.equal('unsupported')
    expect(first.body.data[0].error.code).to.equal(ISafeErrorCode.notFound)
    expect(sendMessage.calledOnce).to.be.true
    expect(getCode.calledOnce).to.be.true
    const missKey = Models.SafeCache.infoNotFoundKey(ETH, TOKEN)
    expect((await Models.SafeCache.findOne({ id: missKey }))?.result).to.deep.equal({ notFound: true })

    const second = await client.post('/v2/workspaces/query/accounts').send({ accounts })
    expect(second.body).to.deep.equal(first.body)
    await expect(
      SafeReadRequestModule.send({ sentAt: Date.now(), network: ETH, address: TOKEN, kind: ISafeReadKind.info }),
    ).to.be.rejectedWith(ErrorKeyEnum.safeNotFound)
    expect(sendMessage.calledOnce).to.be.true
    expect(getCode.calledOnce).to.be.true

    clock.tick(60_000)
    deployed = true
    const found = await client.post('/v2/workspaces/query/accounts').send({ accounts })
    expect(found.status).to.equal(200)
    expect(found.body.data[0]).to.include({ type: 'safe', status: 'available' })
    expect(found.body.data[0].safe).to.include({ address: TOKEN, nonce: '1' })
    expect(sendMessage.calledTwice).to.be.true
    expect(getCode.callCount).to.be.greaterThan(1)
    expect(await Models.SafeCache.findOne({ id: missKey })).to.be.null
  })

  it('keeps an unsupported network without publishing a Safe read', async () => {
    const sendMessage = sandbox.stub(RabbitMQHelper, 'sendMessage')
    const response = await supertest(createApp().callback())
      .post('/v2/workspaces/query/accounts')
      .send({ accounts: [{ network: NetworksEnum.citreaMainnet, address: A }] })
    expect(response.status).to.equal(200)
    expect(response.body.data[0]).to.include({ type: 'unknown', status: 'unsupported', indexed: false })
    expect(response.body.data[0].error).to.deep.equal({ code: ISafeErrorCode.unsupportedChain })
    expect(sendMessage.called).to.equal(false)
  })

  it('returns an empty account list without a Safe read', async () => {
    const sendMessage = sandbox.stub(RabbitMQHelper, 'sendMessage')
    const response = await supertest(createApp().callback())
      .post('/v2/workspaces/query/accounts')
      .send({ accounts: [] })
    expect(response.status).to.equal(200)
    expect(response.body.data).to.deep.equal([])
    expect(sendMessage.called).to.equal(false)
  })

  it('fails the request for an unrelated Safe read error', async () => {
    sandbox.stub(RabbitMQHelper, 'sendMessage').rejects(new Error('safeNotFound'))
    const response = await supertest(createApp().callback())
      .post('/v2/workspaces/query/accounts')
      .send({ accounts: [SCOPE[1]] })
    expect(response.status).to.equal(500)
    expect(response.body).to.deep.equal({ code: 'unknownError', description: 'Internal server error', status: 500 })
  })

  it('keeps governances and members when one Safe read fails', async () => {
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    const sendMessage = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves({
      safeError: { code: ISafeErrorCode.rateLimited, error: 'retry', status: 429, retryAfter: 30 },
    })
    const client = supertest(createApp().callback())
    for (const resource of ['governances', 'members']) {
      const response = await client.post(`/v2/workspaces/query/${resource}`).send({ accounts: SCOPE })
      expect(response.status).to.equal(200)
      expect(response.body.coverage.map((item: any) => item.status)).to.deep.equal(['available', 'unavailable'])
      expect(response.body.partial).to.equal(true)
    }
    expect(sendMessage.callCount).to.equal(2)
  })

  it('merges governance members and Safe owners while preserving their memberships', async () => {
    const member = '0x4444444444444444444444444444444444444444'
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    const plugin = {
      network: ETH,
      address: TOKEN,
      daoAddress: A,
      interfaceType: 'multisig',
      isBody: true,
      tokenAddress: null,
    }
    sandbox.stub(Models.Plugin, 'find').returns({ lean: sandbox.stub().resolves([plugin]) } as any)
    sandbox.stub(MemberGovernanceFactory, 'createFromPlugin').returns({
      findAndPaginateMembers: sandbox.stub().resolves({
        data: [{ address: member, votingPower: '1' }],
        metadata: { page: 1, pageSize: 50, totalPages: 1, totalRecords: 1 },
      }),
    } as any)
    sandbox.stub(SafeController, 'getInfo').resolves({
      address: B,
      owners: [member],
      threshold: 1,
      version: '1.4.1',
      nonce: '1',
      modules: [],
      guard: null,
      meta: { source: ISafeSource.chain, fetchedAt: new Date().toISOString(), stale: false },
    })

    const accounts = [
      { network: ETH, address: A },
      { network: ETH, address: B },
    ]
    const result = await WorkspaceController.getMembers(
      await ValidationSchema.validateParams(WorkspaceSchema.members, { accounts }),
    )
    expect(result.data).to.have.length(1)
    expect(result.data[0]).to.include({ network: ETH, address: member })
    expect(result.data[0]).not.to.have.property('ens')
    expect(result.data[0].memberships.map(item => item.role)).to.deep.equal(['member', 'owner'])
    expect(result.metadata).to.include({ totalRecords: 1, totalPages: 1 })
    expect(result.partial).to.equal(false)

    const owners = await WorkspaceController.getMembers(
      await ValidationSchema.validateParams(WorkspaceSchema.members, { accounts, filters: { role: 'owner' } }),
    )
    expect(owners.data[0].memberships).to.have.length(1)
    expect(owners.data[0].memberships[0].governance).to.deep.equal({ address: B, type: 'safe' })
  })

  it('lists the body plugins of a DAO and the Safe of a selected Safe, but no process or stage body', async () => {
    const C = '0x5555555555555555555555555555555555555555'
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    await Models.Plugin.create({
      address: TOKEN,
      daoAddress: A,
      network: ETH,
      transactionHash: `0x${'1'.repeat(64)}`,
      blockNumber: 1,
      interfaceType: IPluginInterfaceType.spp,
      status: IPluginStatus.installed,
      isSupported: true,
    })
    await Models.Plugin.create({
      address: MULTISIG,
      daoAddress: A,
      network: ETH,
      transactionHash: `0x${'2'.repeat(64)}`,
      blockNumber: 1,
      interfaceType: IPluginInterfaceType.multisig,
      status: IPluginStatus.installed,
      isSupported: true,
      isProcess: true,
      isBody: true,
      name: 'Council',
      description: 'Elected council',
      processKey: 'COUNCIL',
    })
    await Models.PluginSlug.create({ network: ETH, daoAddress: A, pluginAddress: MULTISIG, slug: 'council' })
    // A Safe in an SPP stage belongs to the process, not to the DAO's body list.
    await Models.Setting.create({
      ...fakeSettings,
      id: 'spp-setting',
      network: ETH,
      daoAddress: A,
      pluginAddress: TOKEN,
      status: ISettingStatus.active,
      stages: [{ stageIndex: 0, plugins: [{ address: C, brandId: VotingBodyBrandIdentity.SAFE }] }],
    })
    sandbox.stub(SafeController, 'getInfo').resolves({
      address: B,
      owners: [A],
      threshold: 1,
      version: '1.4.1',
      nonce: '1',
      modules: [],
      guard: null,
      meta: { source: ISafeSource.chain, fetchedAt: new Date().toISOString(), stale: false },
    })

    const result = await WorkspaceController.getGovernances(
      await ValidationSchema.validateParams(WorkspaceSchema.governances, { accounts: SCOPE }),
    )
    // The SPP is a process and C is its stage body: neither is a body of the DAO.
    expect(result.data).to.deep.equal([
      {
        account: { network: ETH, address: A, type: 'dao' },
        governances: [
          {
            address: MULTISIG,
            type: IPluginInterfaceType.multisig,
            slug: 'council',
            name: 'Council',
            description: 'Elected council',
            processKey: 'COUNCIL',
          },
        ],
      },
      // A Safe account has no bodies: it is one itself, and its owners come from the members query.
      { account: { network: BASE, address: B, type: 'safe' }, governances: [] },
    ])
    expect(result.coverage.map(item => item.status)).to.deep.equal(['available', 'available'])
    expect(result.partial).to.equal(false)
  })

  it('reads members from body plugins only and filters them by body', async () => {
    const C = '0x5555555555555555555555555555555555555555'
    const signer = '0x4444444444444444444444444444444444444444'
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    await Models.Plugin.create({
      address: TOKEN,
      daoAddress: A,
      network: ETH,
      transactionHash: `0x${'1'.repeat(64)}`,
      blockNumber: 1,
      interfaceType: IPluginInterfaceType.spp,
      status: IPluginStatus.installed,
      isSupported: true,
      isBody: false,
    })
    await Models.Plugin.create({
      address: MULTISIG,
      daoAddress: A,
      network: ETH,
      transactionHash: `0x${'2'.repeat(64)}`,
      blockNumber: 1,
      interfaceType: IPluginInterfaceType.multisig,
      status: IPluginStatus.installed,
      isSupported: true,
      isProcess: true,
      isBody: true,
    })
    await Models.Setting.create({
      ...fakeSettings,
      id: 'spp-setting',
      network: ETH,
      daoAddress: A,
      pluginAddress: TOKEN,
      status: ISettingStatus.active,
      stages: [{ stageIndex: 0, plugins: [{ address: C, brandId: VotingBodyBrandIdentity.SAFE }] }],
    })
    const createFromPlugin = sandbox.stub(MemberGovernanceFactory, 'createFromPlugin').returns({
      findAndPaginateMembers: sandbox.stub().resolves({
        data: [{ address: signer }],
        metadata: { page: 1, pageSize: 50, totalPages: 1, totalRecords: 1 },
      }),
    } as any)
    const readSafe = sandbox.stub(SafeController, 'getInfo')

    const accounts = [{ network: ETH, address: A }]
    const all = await WorkspaceController.getMembers(
      await ValidationSchema.validateParams(WorkspaceSchema.members, { accounts }),
    )
    // Only the multisig is read: the SPP has no member list and its stage Safe is not a body of the DAO.
    expect(createFromPlugin.args.map(([plugin]) => plugin.address)).to.deep.equal([MULTISIG])
    expect(readSafe.called).to.equal(false)
    expect(all.data.map(member => member.address)).to.deep.equal([signer])

    const byBody = await WorkspaceController.getMembers(
      await ValidationSchema.validateParams(WorkspaceSchema.members, {
        accounts,
        filters: { network: ETH, governanceAddress: MULTISIG },
      }),
    )
    expect(byBody.data.map(member => member.address)).to.deep.equal([signer])
    const byStageSafe = await WorkspaceController.getMembers(
      await ValidationSchema.validateParams(WorkspaceSchema.members, {
        accounts,
        filters: { network: ETH, governanceAddress: C },
      }),
    )
    expect(byStageSafe.data).to.deep.equal([])
  })

  it('lists a Safe holding execute permission as a governance and its owners as members', async () => {
    const SAFE = '0x7777777777777777777777777777777777777777'
    const owner = '0x4444444444444444444444444444444444444444'
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    // What the permission handler writes: a process of the DAO that is not a body of one.
    await Models.Plugin.create({
      address: SAFE,
      daoAddress: A,
      network: ETH,
      transactionHash: `0x${'3'.repeat(64)}`,
      blockNumber: 1,
      interfaceType: IPluginInterfaceType.safe,
      status: IPluginStatus.installed,
      isSupported: true,
      isProcess: true,
      isBody: false,
    })
    await Models.PluginSlug.create({ network: ETH, daoAddress: A, pluginAddress: SAFE, slug: 'safe' })
    // Both rows, because the owner seeding writes both and `SafeMember` reads the member through it.
    await BaseGovernance.ensureBaseMember(owner)
    await Models.SafeMember.create({ network: ETH, safeAddress: SAFE, memberAddress: owner })

    const accounts = [{ network: ETH, address: A }]
    const governances = await WorkspaceController.getGovernances(
      await ValidationSchema.validateParams(WorkspaceSchema.governances, { accounts }),
    )
    expect(governances.data[0].governances).to.deep.equal([
      {
        address: SAFE,
        type: IPluginInterfaceType.safe,
        slug: 'safe',
        name: null,
        description: null,
        processKey: null,
      },
    ])

    const members = await WorkspaceController.getMembers(
      await ValidationSchema.validateParams(WorkspaceSchema.members, { accounts }),
    )
    expect(members.data.map(member => member.address)).to.deep.equal([owner])
    expect(members.data[0].memberships).to.deep.equal([
      {
        account: { network: ETH, address: A },
        governance: { address: SAFE, type: IPluginInterfaceType.safe },
        role: 'owner',
      },
    ])
    expect(members.partial).to.equal(false)
  })

  it('mounts the explicit and unversioned workspace routes and rejects invalid bodies', async () => {
    const client = supertest(createApp().callback())
    for (const path of ['/v2/workspaces/query/assets', '/workspaces/query/assets']) {
      const response = await client.post(path).send({ accounts: [] })
      expect(response.status).to.equal(200)
      expect(response.body.data).to.deep.equal([])
      expect(response.headers['cache-control']).to.equal('no-store')
    }
    expect((await client.post('/v2/workspaces/query/assets').send({})).status).to.equal(400)
    expect((await client.post('/v2/workspaces/query/assets?page=2').send({ accounts: [] })).status).to.equal(400)
  })

  it('serves empty account and governance GET requests without a cache header while POST still works', async () => {
    const client = supertest(createApp().callback())
    for (const resource of ['accounts', 'governances']) {
      for (const path of [`/v3/workspaces/query/${resource}`, `/workspaces/query/${resource}`]) {
        const response = await client.get(path).query({ accounts: '' })
        expect(response.status).to.equal(200)
        expect(response.body.data).to.deep.equal([])
        expect(response.headers['cache-control']).to.equal(undefined)
      }
      const post = await client.post(`/v2/workspaces/query/${resource}`).send({ accounts: [] })
      expect(post.status).to.equal(200)
      expect(post.headers['cache-control']).to.equal('no-store')
    }
    expect((await client.get('/v2/workspaces/query/accounts').query({ accounts: '' })).status).to.equal(405)
  })

  it('lets root POST accounts reach v2 when v3 owns the GET path', async () => {
    const response = await supertest(createApp().callback()).post('/workspaces/query/accounts').send({ accounts: [] })
    expect(response.status).to.equal(200)
    expect(response.body.data).to.deep.equal([])
    expect(response.headers['cache-control']).to.equal('no-store')
  })

  it('accepts a CSV account list, checksums addresses, and drops duplicates', async () => {
    const address = '0xd84C233A7D1578021d21E39785439bEdDB165F3D'
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address, creatorAddress: B })
    const ref = `${ETH}-${address.toLowerCase()}`
    const client = supertest(createApp().callback())
    const csv = await client.get('/v3/workspaces/query/accounts').query({ accounts: `${ref}, ${ref}` })
    expect(csv.status).to.equal(200)
    expect(csv.body.data).to.have.length(1)
    expect(csv.body.data[0]).to.include({ network: ETH, address, type: 'dao' })

    const governances = await client.get('/v3/workspaces/query/governances').query({ accounts: ref })
    expect(governances.status).to.equal(200)
    expect(governances.body.data[0].account).to.include({ network: ETH, address, type: 'dao' })
  })

  it('rejects bad GET refs, unknown keys, and more than 100 refs', async () => {
    const client = supertest(createApp().callback())
    const ref = `${ETH}-${A}`
    const badRef = await client.get('/v3/workspaces/query/accounts').query({ accounts: `${ref},${ETH}-0xnotanaddress` })
    expect(badRef.status).to.equal(400)
    expect(badRef.body.meta.validationError.errors[0]).to.contain('accounts[1]')
    for (const query of [
      {},
      { accounts: `${ETH}-0xnotanaddress` },
      { accounts: [ref, ref] },
      { accounts: ref, unexpected: 'value' },
      { accounts: Array.from({ length: 101 }, () => ref).join(',') },
    ]) {
      const response = await client.get('/v3/workspaces/query/accounts').query(query)
      expect(response.status).to.equal(400)
      expect(response.body.code).to.equal('badParams')
    }
  })

  it('rejects an unknown key as a filter that is not allowed', async () => {
    const client = supertest(createApp().callback())
    const accounts = `${ETH}-${A}`
    for (const [resource, extra, message] of [
      ['accounts', {}, '"filters" is not allowed'],
      ['assets', {}, '"filters.unexpected" is not allowed'],
      ['proposals', {}, '"filters.unexpected" is not allowed'],
      ['members', {}, '"filters.unexpected" is not allowed'],
      ['todo', { memberAddress: A }, '"filters.unexpected" is not allowed'],
    ] as const) {
      const response = await client
        .get(`/v3/workspaces/query/${resource}`)
        .query({ accounts, ...extra, unexpected: '1' })
      expect(response.status).to.equal(400)
      expect(response.body.meta.validationError.errors).to.deep.equal([message])
    }
  })

  it('serves the assets, transactions, proposals and members GET routes with flat pagination', async () => {
    const client = supertest(createApp().callback())
    for (const resource of ['assets', 'transactions', 'proposals', 'members']) {
      for (const path of [`/v3/workspaces/query/${resource}`, `/workspaces/query/${resource}`]) {
        const response = await client.get(path).query({ accounts: '', page: '2', pageSize: '5' })
        expect(response.status).to.equal(200)
        expect(response.body.data).to.deep.equal([])
        expect(response.body.metadata).to.include({ page: 2, pageSize: 5 })
        expect(response.headers['cache-control']).to.equal(undefined)
      }
    }
  })

  it('rejects bad flat filters and pagination on GET like the POST body does', async () => {
    const client = supertest(createApp().callback())
    const accounts = `${ETH}-${A}`
    for (const [resource, query] of [
      ['assets', { accounts, page: '0' }],
      ['assets', { accounts, pageSize: '51' }],
      ['assets', { accounts, sort: 'blockTimestamp' }],
      ['assets', { accounts, tokenAddress: TOKEN }],
      ['assets', { accounts, includeSpam: 'maybe' }],
      ['assets', { accounts, network: [ETH, BASE] }],
      ['assets', { accounts, daoAddress: A }],
      ['assets', { accounts, memberAddress: A }],
      ['transactions', { accounts, sort: 'amountUsd' }],
      ['proposals', { accounts, pluginAddress: A }],
      ['members', { accounts, governanceAddress: A }],
    ] as const) {
      const response = await client.get(`/v3/workspaces/query/${resource}`).query(query)
      expect(response.status, `${resource} ${JSON.stringify(query)}`).to.equal(400)
      expect(response.body.code).to.equal('badParams')
    }
  })

  it('answers an assets GET with two accounts and string flags the same as the POST', async () => {
    await addToken(ETH)
    await addToken(BASE)
    await addToken(ETH, B, 18, true)
    await addAsset(ETH, A, '3')
    await addAsset(BASE, B, '5')
    await addAsset(ETH, A, '7', B)
    const client = supertest(createApp().callback())

    const get = await client
      .get('/v3/workspaces/query/assets')
      .query({ accounts: `${ETH}-${A},${BASE}-${B}`, includeSpam: 'true', pageSize: '2' })
    const post = await client
      .post('/v2/workspaces/query/assets')
      .send({ accounts: SCOPE, filters: { includeSpam: true }, pagination: { pageSize: 2 } })
    expect(get.status).to.equal(200)
    expect(get.body.metadata).to.include({ totalRecords: 3, pageSize: 2 })
    expect(get.body).to.deep.equal(post.body)
  })

  it('keeps only the proposals of the selected plugins inside the selected accounts', async () => {
    const [P1, P2, P3, P4] = ['1', '2', '3', '4'].map(digit => `0x9${digit.repeat(39)}`)
    for (const [network, daoAddress, pluginAddress, proposalIndex] of [
      [ETH, A, P1, '0'],
      [BASE, B, P2, '1'],
      [ETH, A, P3, '2'],
      [ETH, B, P4, '3'],
    ] as const) {
      await Models.Proposal.create({
        ...ProposalList[0],
        id: undefined,
        network,
        daoAddress,
        pluginAddress,
        proposalIndex,
      })
    }
    const client = supertest(createApp().callback())
    const read = async (query: Record<string, string>) => {
      const response = await client
        .get('/v3/workspaces/query/proposals')
        .query({ accounts: `${ETH}-${A},${BASE}-${B}`, ...query })
      expect(response.status).to.equal(200)
      return response.body.data.map((proposal: any) => proposal.pluginAddress).sort()
    }

    expect(await read({ plugins: `${ETH}-${P1},${BASE}-${P2}` })).to.deep.equal([P1, P2])
    expect(await read({ plugins: `${ETH}-${P4}` })).to.deep.equal([])
    expect(await read({ plugins: `${BASE}-${P1}` })).to.deep.equal([])
    expect(await read({ plugins: `${ETH}-${P1},${BASE}-${P2}`, network: BASE })).to.deep.equal([P2])
    expect(await read({})).to.deep.equal([P1, P2, P3])
  })

  it('keeps only the memberships of the selected body and Safe', async () => {
    const SAFE = '0x7777777777777777777777777777777777777777'
    const OTHER_BODY = '0x9999999999999999999999999999999999999999'
    const memberOf: Record<string, string> = {
      [MULTISIG]: '0x4444444444444444444444444444444444444444',
      [SAFE]: '0x5555555555555555555555555555555555555555',
      [OTHER_BODY]: '0x6666666666666666666666666666666666666666',
    }
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    for (const [address, interfaceType, isBody] of [
      [MULTISIG, IPluginInterfaceType.multisig, true],
      [OTHER_BODY, IPluginInterfaceType.multisig, true],
      [SAFE, IPluginInterfaceType.safe, false],
    ] as const) {
      await Models.Plugin.create({
        address,
        daoAddress: A,
        network: ETH,
        transactionHash: `0x${address.slice(2, 4).repeat(32)}`,
        blockNumber: 1,
        interfaceType,
        status: IPluginStatus.installed,
        isSupported: true,
        isProcess: true,
        isBody,
      })
    }
    sandbox.stub(MemberGovernanceFactory, 'createFromPlugin').callsFake(
      plugin =>
        ({
          findAndPaginateMembers: async () => ({
            data: [{ address: memberOf[plugin.address] }],
            metadata: { page: 1, pageSize: 50, totalPages: 1, totalRecords: 1 },
          }),
        }) as any,
    )
    const client = supertest(createApp().callback())
    const read = async (query: Record<string, string>) => {
      const response = await client.get('/v3/workspaces/query/members').query({ accounts: `${ETH}-${A}`, ...query })
      expect(response.status).to.equal(200)
      return response.body.data.flatMap((member: any) =>
        member.memberships.map((membership: any) => membership.governance.address),
      )
    }

    expect(await read({ governances: `${ETH}-${MULTISIG},${ETH}-${SAFE}` })).to.have.members([MULTISIG, SAFE])
    expect(await read({ governances: `${BASE}-${MULTISIG}` })).to.deep.equal([])
    expect(await read({})).to.have.members([MULTISIG, SAFE, OTHER_BODY])
  })

  it('filters GET members by member address', async () => {
    const member = '0x4444444444444444444444444444444444444444'
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    await Models.Plugin.create({
      address: MULTISIG,
      daoAddress: A,
      network: ETH,
      transactionHash: `0x${'2'.repeat(64)}`,
      blockNumber: 1,
      interfaceType: IPluginInterfaceType.multisig,
      status: IPluginStatus.installed,
      isSupported: true,
      isProcess: true,
      isBody: true,
    })
    sandbox.stub(MemberGovernanceFactory, 'createFromPlugin').returns({
      findAndPaginateMembers: sandbox.stub().resolves({
        data: [{ address: member }, { address: B }],
        metadata: { page: 1, pageSize: 50, totalPages: 1, totalRecords: 2 },
      }),
    } as any)

    const response = await supertest(createApp().callback())
      .get('/v3/workspaces/query/members')
      .query({ accounts: `${ETH}-${A}`, memberAddress: member })
    expect(response.status).to.equal(200)
    expect(response.body.data.map((item: any) => item.address)).to.deep.equal([member])
  })

  it('caps the plugins and governances lists at 50 refs each', async () => {
    await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    const client = supertest(createApp().callback())
    const refs = (count: number) => Array.from({ length: count }, () => `${ETH}-${A}`).join(',')
    for (const [resource, list] of [
      ['proposals', 'plugins'],
      ['members', 'governances'],
    ]) {
      const read = (listed: number) =>
        client.get(`/v3/workspaces/query/${resource}`).query({ accounts: refs(100), [list]: refs(listed) })
      expect((await read(50)).status).to.equal(200)
      expect((await read(51)).status).to.equal(400)
    }
  })

  describe('to-do', () => {
    const MEMBER = '0x4444444444444444444444444444444444444444'
    const OTHER = '0x6666666666666666666666666666666666666666'
    const now = () => Math.floor(Date.now() / 1000)

    const todoRequest = (body: any) => ValidationSchema.validateParams(WorkspaceSchema.todo, body)

    const addProposal = (pluginAddress: string, proposalIndex: string, overrides: Record<string, any> = {}) =>
      Models.Proposal.create({
        ...ProposalList[0],
        id: undefined,
        network: ETH,
        daoAddress: A,
        pluginAddress,
        proposalIndex,
        startDate: now() - 100,
        endDate: now() + 1000,
        executed: { ...ProposalList[0].executed, status: false },
        isSubProposal: false,
        ...overrides,
      })

    const addVote = (pluginAddress: string, proposalIndex: string, memberAddress = MEMBER) =>
      Models.Vote.create({
        ...FakeVote,
        id: undefined,
        network: ETH,
        daoAddress: A,
        pluginAddress,
        memberAddress,
        proposalIndex,
        transactionHash: `0x${proposalIndex.padStart(64, '0')}`,
      })

    const addPlugin = (address: string, interfaceType: IPluginInterfaceType, overrides: Record<string, any> = {}) =>
      Models.Plugin.create({
        address,
        daoAddress: A,
        network: ETH,
        transactionHash: `0x${address.slice(2, 4).repeat(32)}`,
        blockNumber: 1,
        interfaceType,
        status: IPluginStatus.installed,
        isSupported: true,
        ...overrides,
      })

    beforeEach(async () => {
      await Models.Dao.create({ ...DaoList[0], id: undefined, network: ETH, address: A, creatorAddress: B })
    })

    it('lists the active proposals of the plugins the member belongs to and skips the ones already voted on', async () => {
      await addPlugin(MULTISIG, IPluginInterfaceType.multisig)
      await Models.PluginMember.create({ memberAddress: MEMBER, pluginAddress: MULTISIG, daoAddress: A, network: ETH })
      await addProposal(MULTISIG, '0', { blockTimestamp: 200 })
      await addProposal(MULTISIG, '1', { executed: { ...ProposalList[0].executed, status: true } })
      await addProposal(MULTISIG, '2')
      await addVote(MULTISIG, '2')
      await addProposal(MULTISIG, '3', { blockTimestamp: 100 })
      await addVote(MULTISIG, '3', OTHER)
      await addProposal(TOKEN, '4')
      await addProposal(MULTISIG, '5', { endDate: now() - 10 })
      await addProposal(MULTISIG, '6', { startDate: now() + 100, endDate: now() + 1000 })

      const result = await WorkspaceController.getTodo(
        await todoRequest({ accounts: [SCOPE[0]], memberAddress: MEMBER }),
      )
      // Newest first, as the other proposal lists.
      expect(result.proposals.map((proposal: any) => proposal.proposalIndex)).to.deep.equal(['0', '3'])
      // `daoInfo` embeds the DAO lookup as the list endpoints do, so the rows are shaped like theirs.
      expect((result.proposals[0] as any).dao).to.have.length(1)
      expect(result.proposals[0].voteEndDate).to.equal(result.proposals[0].endDate)
      expect(result.transactions).to.deep.equal([])
      expect(result.coverage).to.deep.equal([
        { account: SCOPE[0], resource: 'todo', source: 'index', status: 'available' },
      ])
      expect(result.partial).to.equal(false)
    })

    it('caps the proposals after leaving out the ones the member already voted on', async () => {
      await addPlugin(MULTISIG, IPluginInterfaceType.multisig)
      await Models.PluginMember.create({ memberAddress: MEMBER, pluginAddress: MULTISIG, daoAddress: A, network: ETH })
      await addProposal(MULTISIG, 'old', { blockTimestamp: 1 })
      for (let index = 0; index < WORKSPACE_TODO_LIMIT; index++) {
        await addProposal(MULTISIG, String(index), { blockTimestamp: 100 + index })
        await addVote(MULTISIG, String(index))
      }

      const result = await WorkspaceController.getTodo(
        await todoRequest({ accounts: [SCOPE[0]], memberAddress: MEMBER }),
      )
      expect(result.proposals.map((proposal: any) => proposal.proposalIndex)).to.deep.equal(['old'])
    })

    it('returns no proposal for a member of no plugin without reading the proposals', async () => {
      await addProposal(MULTISIG, '0')
      const find = sandbox.spy(Models.Proposal, 'findWithPagination')

      const result = await WorkspaceController.getTodo(
        await todoRequest({ accounts: [SCOPE[0]], memberAddress: MEMBER }),
      )
      expect(result.proposals).to.deep.equal([])
      expect(find.called).to.equal(false)
    })

    describe('token, ve and lock-to-vote voters', () => {
      const VE_VOTING = '0x7777777777777777777777777777777777777777'
      const LOCK_TO_VOTE = '0x9999999999999999999999999999999999999999'
      const VOTING_TOKEN = '0x1010101010101010101010101010101010101010'
      const ESCROW = '0x2020202020202020202020202020202020202020'
      const ESCROW_ADAPTER = '0x3030303030303030303030303030303030303030'
      const LOCK_MANAGER = '0x4040404040404040404040404040404040404040'

      const addMemberships = async (votingPower: string, lock: Record<string, any> = {}) => {
        await Models.TokenMember.create({
          memberAddress: MEMBER,
          tokenAddress: VOTING_TOKEN,
          network: ETH,
          votingPower,
        })
        await Models.Lock.create({
          network: ETH,
          escrowAddress: ESCROW,
          transactionHash: '0xlocktx',
          transactionIndex: 0,
          logIndex: 0,
          memberAddress: MEMBER,
          nftAddress: '0xnftaddress',
          tokenAddress: ESCROW_ADAPTER,
          exitQueueAddress: '0xexitqueueaddress',
          tokenId: '1',
          delegateReceiverAddress: MEMBER,
          ...lock,
        })
        await Models.LockToVoteMember.create({
          memberAddress: MEMBER,
          lockManagerAddress: LOCK_MANAGER,
          network: ETH,
          votingPower,
        })
      }

      // One token voting, one ve and one lock-to-vote plugin on the account, each with an open proposal.
      beforeEach(async () => {
        await addPlugin(TOKEN, IPluginInterfaceType.tokenVoting, { tokenAddress: VOTING_TOKEN })
        await addPlugin(VE_VOTING, IPluginInterfaceType.tokenVoting, {
          tokenAddress: ESCROW_ADAPTER,
          votingEscrow: { escrowAddress: ESCROW },
        })
        await addPlugin(LOCK_TO_VOTE, IPluginInterfaceType.lockToVote, { lockManagerAddress: LOCK_MANAGER })
        await addProposal(TOKEN, '1', { blockTimestamp: 300 })
        await addProposal(VE_VOTING, '2', { blockTimestamp: 200 })
        await addProposal(LOCK_TO_VOTE, '3', { blockTimestamp: 100 })
      })

      it('lists the open proposal of a token voter, a ve voter and a lock-to-vote voter', async () => {
        await addMemberships('1')

        const result = await WorkspaceController.getTodo(
          await todoRequest({ accounts: [SCOPE[0]], memberAddress: MEMBER }),
        )
        expect(result.proposals.map((proposal: any) => proposal.proposalIndex)).to.deep.equal(['1', '2', '3'])
      })

      it('lists no proposal for a wallet with zero voting power and only a withdrawn lock', async () => {
        await addMemberships('0', { lockWithdraw: { status: true } })

        const result = await WorkspaceController.getTodo(
          await todoRequest({ accounts: [SCOPE[0]], memberAddress: MEMBER }),
        )
        expect(result.proposals).to.deep.equal([])
      })
    })

    it('votes on a process proposal through the sub-proposal of a current-stage body the member sits in', async () => {
      await addPlugin(TOKEN, IPluginInterfaceType.spp, { isProcess: true })
      await addPlugin(MULTISIG, IPluginInterfaceType.multisig, { isBody: true })
      await Models.PluginMember.create({ memberAddress: MEMBER, pluginAddress: MULTISIG, daoAddress: A, network: ETH })
      const stage = (stageIndex: number) => ({
        stageIndex,
        voteDuration: 1000,
        minAdvance: 0,
        maxAdvance: 2000,
        approvalThreshold: 1,
        vetoThreshold: 0,
        plugins: [{ address: MULTISIG }],
      })
      const process = (proposalIndex: string, subIndex: string, overrides: Record<string, any> = {}) =>
        addProposal(TOKEN, proposalIndex, {
          stageIndex: 0,
          lastStageTransition: now() - 100,
          settings: { ...ProposalList[0].settings, stages: [stage(0), stage(1)] },
          subProposals: [{ pluginAddress: MULTISIG, proposalIndex: subIndex, stageIndex: 0 }],
          ...overrides,
        })
      const subProposal = (proposalIndex: string) =>
        addProposal(MULTISIG, proposalIndex, { isSubProposal: true, stageIndex: 0 })

      // Open stage with the member's body: listed through its sub-proposal.
      await process('10', '11')
      await subProposal('11')
      // Same, but the member already voted on the sub-proposal.
      await process('20', '21')
      await subProposal('21')
      await addVote(MULTISIG, '21')
      // The stage's vote window has closed.
      await process('30', '31', { lastStageTransition: now() - 5000, startDate: now() - 5000 })
      await subProposal('31')
      // The member's body sits in a stage the proposal has not reached.
      await process('40', '41', {
        stageIndex: 1,
        settings: { ...ProposalList[0].settings, stages: [{ ...stage(0), plugins: [] }, stage(1)] },
        subProposals: [],
      })

      const result = await WorkspaceController.getTodo(
        await todoRequest({ accounts: [SCOPE[0]], memberAddress: MEMBER }),
      )
      expect(result.proposals.map((proposal: any) => proposal.proposalIndex)).to.deep.equal(['10'])
      // The window of a process proposal is its current stage's, not its stored `endDate` of 0.
      expect(result.proposals[0].voteEndDate).to.equal(result.proposals[0].startDate + 1000)
    })

    it('lists the live Safe transactions the member owns but has not confirmed, with the Safe state and nonce rivals', async () => {
      const C = '0x5555555555555555555555555555555555555555'
      const confirmedBy = (owner: string) => ({
        confirmations: [{ owner, signature: '0xsig', signatureType: 'EOA', submissionDate: '2026-09-02T00:00:00Z' }],
      })
      await Models.SafeMember.ensure(BASE, B, MEMBER)
      await addPending(SCOPE[1], '0xa1', '1')
      await addPending(SCOPE[1], '0xa2', '1', confirmedBy(MEMBER.toLowerCase()))
      await addPending(SCOPE[1], '0xa3', '2', confirmedBy(OTHER))
      await addPending(SCOPE[1], '0xa4', '3', { state: ISafeTransactionState.executed })
      // A tracked Safe the member does not own contributes nothing and is never read from chain.
      await Models.SafeMember.ensure(BASE, C, OTHER)
      await addPending({ network: BASE, address: C }, '0xc1', '1')
      const getInfo = sandbox.stub(SafeController, 'getInfo').resolves(SAFE_INFO)
      const sendMessage = sandbox.stub(RabbitMQHelper, 'sendMessage').resolves(null)

      const result = await WorkspaceController.getTodo(
        await todoRequest({ accounts: [...SCOPE, { network: BASE, address: C }], memberAddress: MEMBER }),
      )
      expect(result.proposals).to.deep.equal([])
      expect(
        result.transactions.map(({ id, account, safe, hasNonceRival, transaction }) => ({
          id,
          account,
          safe,
          hasNonceRival,
          safeTxHash: transaction.safeTxHash,
          isExecuted: transaction.isExecuted,
          signatures: transaction.signatures,
        })),
      ).to.deep.equal([
        {
          id: Models.SafeTransaction.buildId(BASE, B, '0xa1'),
          account: SCOPE[1],
          safe: { nonce: '1', threshold: 1, version: '1.4.1' },
          hasNonceRival: true,
          safeTxHash: '0xa1',
          isExecuted: false,
          signatures: null,
        },
        {
          id: Models.SafeTransaction.buildId(BASE, B, '0xa3'),
          account: SCOPE[1],
          safe: { nonce: '1', threshold: 1, version: '1.4.1' },
          hasNonceRival: false,
          safeTxHash: '0xa3',
          isExecuted: false,
          signatures: null,
        },
      ])
      expect(getInfo.callCount).to.equal(1)
      expect(getInfo.firstCall.args).to.deep.equal([BASE, B])
      // The owned Safe has never been pulled, so its queue refresh is requested; the other is left alone.
      expect(sendMessage.callCount).to.equal(1)
      // Neither Safe has its transfers indexed: the to-do list holds pending rows only, so that does not matter.
      expect(await Models.SafeAccount.countDocuments({ transfersSyncedAt: { $ne: null } })).to.equal(0)
      expect(result.coverage.map(item => [item.resource, item.source, item.status, item.stale ?? false])).to.deep.equal(
        [
          ['todo', 'index', 'available', false],
          ['todo', 'safe', 'available', true],
          ['todo', 'safe', 'available', true],
        ],
      )
    })

    it('keeps the rows of a Safe whose chain read fails and drops their Safe state', async () => {
      await Models.SafeMember.ensure(BASE, B, MEMBER)
      await addPending(SCOPE[1], '0xa1', '1')
      // Answers the info read with a Safe error; the queue refresh request gets the same harmless reply.
      sandbox.stub(RabbitMQHelper, 'sendMessage').resolves({
        safeError: { code: ISafeErrorCode.upstreamError, error: 'Safe read failed', status: 502 },
      })

      const result = await WorkspaceController.getTodo(await todoRequest({ accounts: SCOPE, memberAddress: MEMBER }))
      expect(result.transactions).to.have.length(1)
      expect(result.transactions[0].safe).to.equal(null)
    })

    it('serves the route and requires the member address', async () => {
      const client = supertest(createApp().callback())
      expect((await client.post('/v2/workspaces/query/todo').send({ accounts: [] })).status).to.equal(400)
      const response = await client.post('/v2/workspaces/query/todo').send({ accounts: [], memberAddress: MEMBER })
      expect(response.status).to.equal(200)
      expect(response.body).to.deep.equal({ proposals: [], transactions: [], coverage: [], partial: false })
      expect(response.headers['cache-control']).to.equal('no-store')
    })

    it('serves the GET route and requires the member address', async () => {
      const client = supertest(createApp().callback())
      for (const query of [{ accounts: '' }, { accounts: '', memberAddress: MEMBER, page: '1' }]) {
        expect((await client.get('/v3/workspaces/query/todo').query(query)).status).to.equal(400)
      }
      for (const path of ['/v3/workspaces/query/todo', '/workspaces/query/todo']) {
        const response = await client.get(path).query({ accounts: '', memberAddress: MEMBER, network: ETH })
        expect(response.status).to.equal(200)
        expect(response.body).to.deep.equal({ proposals: [], transactions: [], coverage: [], partial: false })
        expect(response.headers['cache-control']).to.equal(undefined)
      }
    })
  })
})
