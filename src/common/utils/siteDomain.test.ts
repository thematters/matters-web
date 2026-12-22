import { describe, expect, it } from 'vitest'

import { isAltSiteDomainHost } from './siteDomain'

describe('utils/siteDomain isAltSiteDomainHost', () => {
  it('matches matters.icu and its subdomains', () => {
    expect(isAltSiteDomainHost('matters.icu')).toBe(true)
    expect(isAltSiteDomainHost('www.matters.icu')).toBe(true)
    expect(isAltSiteDomainHost('matters.icu:443')).toBe(true)
  })

  it('does not match other domains', () => {
    expect(isAltSiteDomainHost('matters.town')).toBe(false)
    expect(isAltSiteDomainHost('matters.news')).toBe(false)
    expect(isAltSiteDomainHost('notmatters.icu')).toBe(false)
    expect(isAltSiteDomainHost('localhost:3000')).toBe(false)
    expect(isAltSiteDomainHost('')).toBe(false)
  })
})
