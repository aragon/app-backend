import config from '@config'
import logger from '@logger'
import { ValuationProviderError } from '@modules/valuation/provider'
import DeBankProvider from '@modules/valuation/providers/debank'
import type { HexAddress } from '@types'
import axios from 'axios'
import { expect } from 'chai'
import * as sinon from 'sinon'
import { type SinonSandbox } from 'sinon'

const ADDRESS = '0xd84C233A7D1578021d21E39785439bEdDB165F3D' as HexAddress

const axiosError = (status?: number, headers: Record<string, string> = {}) =>
  Object.assign(new Error(`HTTP ${String(status)}`), {
    isAxiosError: true,
    response: status == null ? undefined : { status, headers },
  })

const totalBalance = (total: unknown) => ({ data: { total_usd_value: total, chain_list: [] } })

describe('Module: valuation/debank', () => {
  let sandbox: SinonSandbox
  let logError: sinon.SinonStub

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    logError = sandbox.stub(logger, 'error')
    sandbox.stub(config.VALUATION, 'DEBANK_ACCESS_KEY').value('db_test')
  })

  afterEach(() => sandbox.restore())

  it('reads total_usd_value of the address, sending the key in the AccessKey header', async () => {
    const get = sandbox.stub(axios, 'get').resolves(totalBalance(1234.5678))

    const result = await DeBankProvider.getTotalUsd(ADDRESS)

    expect(result).to.equal(1234.5678)
    const [url, options] = get.firstCall.args as [string, { params: unknown; headers: Record<string, string> }]
    expect(url).to.equal(`${config.VALUATION.DEBANK_BASE_URI}/v1/user/total_balance`)
    expect(options.params).to.deep.equal({ id: ADDRESS })
    expect(options.headers.AccessKey).to.equal('db_test')
  })

  it('refuses to call without a key', async () => {
    sandbox.restore()
    sandbox.stub(config.VALUATION, 'DEBANK_ACCESS_KEY').value(null)
    const get = sandbox.stub(axios, 'get')

    expect(DeBankProvider.isConfigured()).to.equal(false)
    const error = await DeBankProvider.getTotalUsd(ADDRESS).catch(e => e)

    expect(error).to.be.instanceOf(ValuationProviderError)
    expect(error.code).to.equal('not-configured')
    expect(get.called).to.equal(false)
  })

  it('maps a 429 to rate-limited with the upstream Retry-After, clamped', async () => {
    const get = sandbox.stub(axios, 'get')
    get.onFirstCall().rejects(axiosError(429, { 'retry-after': '12' }))
    get.onSecondCall().rejects(axiosError(429, { 'retry-after': '999999' }))
    get.onThirdCall().rejects(axiosError(429))

    const retryAfters: Array<number | undefined> = []
    for (let call = 0; call < 3; call++) {
      const error = await DeBankProvider.getTotalUsd(ADDRESS).catch(e => e)
      expect(error.code).to.equal('rate-limited')
      retryAfters.push(error.retryAfter)
    }

    expect(retryAfters).to.deep.equal([12, 3600, 60])
  })

  it('maps a 403 (capacity limit) to budget-exhausted and logs it', async () => {
    sandbox.stub(axios, 'get').rejects(axiosError(403))

    const error = await DeBankProvider.getTotalUsd(ADDRESS).catch(e => e)

    expect(error.code).to.equal('budget-exhausted')
    expect(error.retryAfter).to.equal(300)
    expect(logError.calledOnce).to.equal(true)
  })

  it('maps a 401 (bad access key) to not-configured and logs it', async () => {
    sandbox.stub(axios, 'get').rejects(axiosError(401))

    const error = await DeBankProvider.getTotalUsd(ADDRESS).catch(e => e)

    expect(error.code).to.equal('not-configured')
    expect(logError.calledOnce).to.equal(true)
  })

  it('maps 400, 500 and a missing answer to unavailable', async () => {
    const get = sandbox.stub(axios, 'get')
    get.onFirstCall().rejects(axiosError(400))
    get.onSecondCall().rejects(axiosError(500))
    get.onThirdCall().rejects(axiosError())

    for (let call = 0; call < 3; call++) {
      const error = await DeBankProvider.getTotalUsd(ADDRESS).catch(e => e)
      expect(error.code).to.equal('unavailable')
      expect(error.retryAfter).to.equal(undefined)
    }
  })

  it('rejects a response without a numeric total', async () => {
    const get = sandbox.stub(axios, 'get')
    get.onFirstCall().resolves(totalBalance('12'))
    get.onSecondCall().resolves({ data: {} })
    get.onThirdCall().resolves(totalBalance(Number.NaN))

    for (let call = 0; call < 3; call++) {
      const error = await DeBankProvider.getTotalUsd(ADDRESS).catch(e => e)
      expect(error.code).to.equal('invalid-response')
    }
  })
})
