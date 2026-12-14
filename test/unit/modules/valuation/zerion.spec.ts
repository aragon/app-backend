import config from '@config'
import { ValuationProviderError } from '@modules/valuation/provider'
import ZerionProvider from '@modules/valuation/providers/zerion'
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

const portfolio = (positions: unknown) => ({ data: { data: { attributes: { total: { positions } } } } })

describe('Module: valuation/zerion', () => {
  let sandbox: SinonSandbox

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    sandbox.stub(config.VALUATION, 'ZERION_API_KEY').value('zk_test')
  })

  afterEach(() => sandbox.restore())

  it('reads total.positions of the whole wallet, DeFi positions included, with the key as Basic auth', async () => {
    const get = sandbox.stub(axios, 'get').resolves(portfolio(1234.5678))

    const result = await ZerionProvider.getTotalUsd(ADDRESS)

    expect(result).to.equal(1234.5678)
    const [url, options] = get.firstCall.args as [string, { params: unknown; headers: Record<string, string> }]
    expect(url).to.equal(`${config.VALUATION.ZERION_BASE_URI}/wallets/${ADDRESS}/portfolio`)
    expect(options.params).to.deep.equal({ currency: 'usd', 'filter[positions]': 'no_filter' })
    expect(options.headers.Authorization).to.equal(`Basic ${Buffer.from('zk_test:').toString('base64')}`)
  })

  it('refuses to call without a key', async () => {
    sandbox.restore()
    sandbox.stub(config.VALUATION, 'ZERION_API_KEY').value(null)
    const get = sandbox.stub(axios, 'get')

    expect(ZerionProvider.isConfigured()).to.equal(false)
    const error = await ZerionProvider.getTotalUsd(ADDRESS).catch(e => e)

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
      const error = await ZerionProvider.getTotalUsd(ADDRESS).catch(e => e)
      expect(error.code).to.equal('rate-limited')
      retryAfters.push(error.retryAfter)
    }

    expect(retryAfters).to.deep.equal([12, 3600, 60])
  })

  it('maps a 503 (wallet data being prepared) to unavailable with a retry hint', async () => {
    sandbox.stub(axios, 'get').rejects(axiosError(503, { 'retry-after': '7' }))

    const error = await ZerionProvider.getTotalUsd(ADDRESS).catch(e => e)

    expect(error.code).to.equal('unavailable')
    expect(error.retryAfter).to.equal(7)
  })

  it('maps other statuses and a missing answer to unavailable', async () => {
    const get = sandbox.stub(axios, 'get')
    get.onFirstCall().rejects(axiosError(500))
    get.onSecondCall().rejects(axiosError())

    for (let call = 0; call < 2; call++) {
      const error = await ZerionProvider.getTotalUsd(ADDRESS).catch(e => e)
      expect(error.code).to.equal('unavailable')
      expect(error.retryAfter).to.equal(undefined)
    }
  })

  it('rejects a response without a numeric total', async () => {
    const get = sandbox.stub(axios, 'get')
    get.onFirstCall().resolves(portfolio('12'))
    get.onSecondCall().resolves({ data: {} })
    get.onThirdCall().resolves(portfolio(Number.NaN))

    for (let call = 0; call < 3; call++) {
      const error = await ZerionProvider.getTotalUsd(ADDRESS).catch(e => e)
      expect(error.code).to.equal('invalid-response')
    }
  })
})
