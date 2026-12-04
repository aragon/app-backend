import { isIP } from 'node:net'

/** The key of every request whose client IP is missing or unreadable. They share one limit. */
export const UNKNOWN_CALLER = 'unknown'

/**
 * Who sent a request, for limits counted per caller.
 *
 * The app reaches this API through its Vercel proxy, which forwards the browser's headers. Vercel sets
 * `x-forwarded-for` to the client IP and overwrites whatever the client sent, and `x-vercel-forwarded-for`
 * to the same value. The second is read first: a proxy in front of this API may add to `x-forwarded-for`,
 * and no standard one touches the Vercel header. The left-most `x-forwarded-for` entry is the fallback, as
 * anything in between appends on the right. `x-real-ip` is not read: an ingress commonly overwrites it with
 * the address that connected, which here is a Vercel function, not the user. Nor is `ctx.request.ip`, for
 * the same reason.
 *
 * Trusting these headers relies on the API being reachable only with the app's API key.
 */
const ClientIpHelper = {
  /** The caller key of a request: its client IP, an IPv6 address cut to its /64, or `UNKNOWN_CALLER`. */
  callerKey(headers: Record<string, string | string[] | undefined>): string {
    for (const name of ['x-vercel-forwarded-for', 'x-forwarded-for']) {
      const ip = ClientIpHelper._firstEntry(headers[name])
      const key = ip && ClientIpHelper._normalize(ip)
      if (key) return key
    }
    return UNKNOWN_CALLER
  },

  _firstEntry(value: string | string[] | undefined): string | null {
    const first = (Array.isArray(value) ? value[0] : value)?.split(',')[0]?.trim()
    return first || null
  },

  /**
   * An IPv4 address as is, an IPv4-mapped IPv6 address as its IPv4, any other IPv6 address as its /64
   * network - one subscriber usually holds a whole /64 and could otherwise rotate through it. Null for
   * anything that is not an IP.
   */
  _normalize(raw: string): string | null {
    const ip = raw.split('%')[0].toLowerCase()
    const version = isIP(ip)
    if (version === 4) return ip
    if (version !== 6) return null

    const groups = ClientIpHelper._expand(ip)
    if (groups.slice(0, 5).every(group => group === '0') && groups[5] === 'ffff') {
      const [high, low] = groups.slice(6).map(group => parseInt(group, 16))
      return [high >> 8, high & 0xff, low >> 8, low & 0xff].join('.')
    }

    return `${groups.slice(0, 4).join(':')}::/64`
  },

  /** The eight 16-bit groups of a valid IPv6 address, without leading zeros. */
  _expand(ip: string): string[] {
    const [head, tail] = ip.includes('::') ? ip.split('::') : [ip, null]
    const groups = (part: string) =>
      part
        ? part.split(':').flatMap(group => {
            if (!group.includes('.')) return [group]
            // A trailing dotted IPv4 is the last two groups.
            const [a, b, c, d] = group.split('.').map(Number)
            return [((a << 8) | b).toString(16), ((c << 8) | d).toString(16)]
          })
        : []
    const left = groups(head)
    const right = tail == null ? [] : groups(tail)
    const zeros = tail == null ? [] : new Array<string>(8 - left.length - right.length).fill('0')
    return [...left, ...zeros, ...right].map(group => parseInt(group, 16).toString(16))
  },
}

export default ClientIpHelper
