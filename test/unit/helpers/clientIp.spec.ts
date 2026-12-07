import ClientIpHelper, { UNKNOWN_CALLER } from '@helpers/clientIp'
import { expect } from 'chai'

describe('Helper: ClientIp', () => {
  const key = (headers: Record<string, string | string[] | undefined>) => ClientIpHelper.callerKey(headers)

  it('reads the Vercel header first, then the left-most forwarded entry', () => {
    expect(key({ 'x-vercel-forwarded-for': '203.0.113.7', 'x-forwarded-for': '198.51.100.9' })).to.equal('203.0.113.7')
    expect(key({ 'x-forwarded-for': ' 198.51.100.9 , 10.0.0.1' })).to.equal('198.51.100.9')
    expect(key({ 'x-forwarded-for': ['198.51.100.9, 10.0.0.1', '10.0.0.2'] })).to.equal('198.51.100.9')
  })

  it('ignores x-real-ip, which an ingress overwrites with the proxy that connected', () => {
    expect(key({ 'x-real-ip': '203.0.113.7' })).to.equal(UNKNOWN_CALLER)
  })

  it('falls back to the next header when one is not an IP', () => {
    expect(key({ 'x-vercel-forwarded-for': 'garbage', 'x-forwarded-for': '198.51.100.9' })).to.equal('198.51.100.9')
    expect(key({ 'x-vercel-forwarded-for': '', 'x-forwarded-for': 'unknown' })).to.equal(UNKNOWN_CALLER)
    expect(key({})).to.equal(UNKNOWN_CALLER)
  })

  it('keys an IPv6 address by its /64 network, however it is written', () => {
    const network = '2001:db8:85a3:8d3::/64'
    expect(key({ 'x-forwarded-for': '2001:db8:85a3:8d3:1319:8a2e:370:7348' })).to.equal(network)
    expect(key({ 'x-forwarded-for': '2001:0DB8:85A3:08D3::1' })).to.equal(network)
    expect(key({ 'x-forwarded-for': '2001:db8:85a3:8d3:ffff::9%eth0' })).to.equal(network)
    expect(key({ 'x-forwarded-for': '2001:db8::1' })).to.equal('2001:db8:0:0::/64')
    expect(key({ 'x-forwarded-for': '::1' })).to.equal('0:0:0:0::/64')
    expect(key({ 'x-forwarded-for': '64:ff9b::192.0.2.33' })).to.equal('64:ff9b:0:0::/64')
  })

  it('keys an IPv4-mapped IPv6 address as its IPv4', () => {
    expect(key({ 'x-forwarded-for': '::ffff:203.0.113.7' })).to.equal('203.0.113.7')
    expect(key({ 'x-forwarded-for': '::ffff:cb00:7107' })).to.equal('203.0.113.7')
    expect(key({ 'x-forwarded-for': '0:0:0:0:0:ffff:203.0.113.7' })).to.equal('203.0.113.7')
  })
})
