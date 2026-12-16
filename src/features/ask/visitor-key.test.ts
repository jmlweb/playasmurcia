import { describe, expect, it } from 'vitest'

import { visitorKey } from './visitor-key'

describe('visitorKey', () => {
  it('keeps an IPv4 address whole', () => {
    expect(visitorKey('203.0.113.7')).toBe('203.0.113.7')
  })

  it('reduces an IPv6 address to its /64 prefix', () => {
    expect(visitorKey('2001:DB8:12:34:aaaa:bbbb:cccc:dddd')).toBe(
      '2001:db8:12:34',
    )
    expect(visitorKey('2001:db8:12:34::1')).toBe('2001:db8:12:34')
  })

  it('expands a compressed prefix before cutting it', () => {
    expect(visitorKey('2001:db8::1')).toBe('2001:db8:0:0')
    expect(visitorKey('::1')).toBe('0:0:0:0')
  })

  it('shares one key when the address is missing', () => {
    expect(visitorKey(undefined)).toBe('unknown')
  })
})
