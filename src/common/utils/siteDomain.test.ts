import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getCallbackSiteDomain,
  getSiteHostPattern,
  isCurrentSiteUrl,
  toCurrentSiteDomain,
} from './siteDomain'

const API_URL = 'https://server.matters.news/graphql'

const visit = (host: string) => vi.stubGlobal('window', { location: { host } })

describe('utils/siteDomain', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_RUNTIME_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_SITE_DOMAIN', 'matters.icu')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it.each([
    ['matters.news', 'https://server.matters.news/graphql'],
    ['matters.icu', 'https://server.matters.icu/graphql'],
    ['matters.town', 'https://server.matters.town/graphql'],
    ['web-next.matters.town', 'https://server.matters.town/graphql'],
    ['notmatters.icu', API_URL],
    ['localhost:3000', API_URL],
  ])('uses the API on the visited domain %s', (host, expected) => {
    visit(host)
    expect(toCurrentSiteDomain(API_URL)).toBe(expected)
  })

  it('keeps the configured API during SSR', () => {
    vi.stubGlobal('window', undefined)
    expect(toCurrentSiteDomain(API_URL)).toBe(API_URL)
  })

  it('never switches services outside of production builds', () => {
    vi.stubEnv('NEXT_PUBLIC_RUNTIME_ENV', 'development')
    vi.stubEnv('NEXT_PUBLIC_SITE_DOMAIN', 'matters.icu')
    visit('matters.news')
    const stagingApi = 'https://server.matters.icu/graphql'
    expect(toCurrentSiteDomain(stagingApi)).toBe(stagingApi)
    expect(getCallbackSiteDomain()).toBe('matters.icu')
  })

  it('keeps callbacks on the visited domain', () => {
    visit('matters.town')
    expect(getCallbackSiteDomain()).toBe('matters.town')
    visit('example.com')
    expect(getCallbackSiteDomain()).toBe('matters.icu')
  })

  it('only allows redirects to the current or primary domain', () => {
    visit('matters.town')
    expect(isCurrentSiteUrl('https://matters.town/me')).toBe(true)
    expect(isCurrentSiteUrl('https://matters.icu/me')).toBe(true)
    expect(isCurrentSiteUrl('https://matters.news/me')).toBe(false)
    expect(isCurrentSiteUrl('https://matters.icu.evil.com/')).toBe(false)
    expect(isCurrentSiteUrl('https://matters.icu@evil.com/')).toBe(false)
    expect(isCurrentSiteUrl('javascript:alert(1)')).toBe(false)
    expect(isCurrentSiteUrl('')).toBe(false)
  })

  it('matches article links on every domain', () => {
    const regex = new RegExp(`^https://${getSiteHostPattern()}/a/[a-z0-9]+`)
    expect(regex.test('https://matters.town/a/abc123')).toBe(true)
    expect(regex.test('https://matters.icu/a/abc123')).toBe(true)
    expect(regex.test('https://web-next.matters.news/a/abc123')).toBe(true)
    expect(regex.test('https://mattersxnews/a/abc123')).toBe(false)
    expect(regex.test('https://evil.com/a/abc123')).toBe(false)
  })
})
