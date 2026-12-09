import { getSafeShortName, safeTxServiceShortNames } from '@src/types/safeNetwork'
import { NetworksEnum } from '@types'
import { expect } from 'chai'

describe('Types: safeNetwork', () => {
  it('resolves the Safe short name for BNB mainnet', () => {
    expect(safeTxServiceShortNames[NetworksEnum.bnbMainnet]).to.equal('bnb')
    expect(getSafeShortName(NetworksEnum.bnbMainnet)).to.equal('bnb')
  })

  it('resolves the Safe short name for Base Sepolia', () => {
    expect(safeTxServiceShortNames[NetworksEnum.baseSepolia]).to.equal('basesep')
    expect(getSafeShortName(NetworksEnum.baseSepolia)).to.equal('basesep')
  })

  it('resolves the Safe short name for Robinhood mainnet', () => {
    expect(safeTxServiceShortNames[NetworksEnum.robinhoodMainnet]).to.equal('robinhood')
    expect(getSafeShortName(NetworksEnum.robinhoodMainnet)).to.equal('robinhood')
  })

  // The app keeps the same map (`safeTxServiceShortNames` in apps/app); a network one side serves and the other
  // does not shows in the app as an account it offers but the backend rejects. Update both together.
  it('serves exactly the networks the app serves', () => {
    expect(safeTxServiceShortNames).to.deep.equal({
      [NetworksEnum.ethereumMainnet]: 'eth',
      [NetworksEnum.ethereumSepolia]: 'sep',
      [NetworksEnum.baseSepolia]: 'basesep',
      [NetworksEnum.polygonMainnet]: 'pol',
      [NetworksEnum.baseMainnet]: 'base',
      [NetworksEnum.arbitrumMainnet]: 'arb1',
      [NetworksEnum.optimismMainnet]: 'oeth',
      [NetworksEnum.avaxMainnet]: 'avax',
      [NetworksEnum.zksyncMainnet]: 'zksync',
      [NetworksEnum.katanaMainnet]: 'katana',
      [NetworksEnum.hemiMainnet]: 'hemi',
      [NetworksEnum.monadMainnet]: 'monad',
      [NetworksEnum.robinhoodMainnet]: 'robinhood',
      [NetworksEnum.bnbMainnet]: 'bnb',
    })
  })

  it('returns undefined for testnets without a Safe service', () => {
    expect(getSafeShortName(NetworksEnum.ethereumHoodi)).to.be.undefined
    expect(getSafeShortName(NetworksEnum.polygonAmoy)).to.be.undefined
    expect(getSafeShortName(NetworksEnum.bnbTestnet)).to.be.undefined
  })

  it('returns undefined for a network with no Safe service', () => {
    expect(getSafeShortName(NetworksEnum.citreaMainnet)).to.be.undefined
  })
})
