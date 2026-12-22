import { afterEach, describe, expect, it, vi } from 'vitest'

import { getDomainRedirects } from '@/configs/redirects'

const setEnv = (runtime: string, siteDomain: string) => {
  vi.stubEnv('NEXT_PUBLIC_RUNTIME_ENV', runtime)
  vi.stubEnv('NEXT_PUBLIC_SITE_DOMAIN', siteDomain)
}

describe('configs/redirects', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('sends matters.news to the primary domain temporarily', () => {
    setEnv('production', 'matters.icu')
    const [redirect, ...rest] = getDomainRedirects()
    expect(rest).toEqual([])
    expect(redirect).toMatchObject({
      source: '/:path*',
      destination: 'https://matters.icu/:path*',
      permanent: false,
    })

    const host = new RegExp(`^${redirect.has[0].value}$`)
    expect(host.test('matters.news')).toBe(true)
    expect(host.test('server.matters.news')).toBe(false)
    expect(host.test('matters.icu')).toBe(false)
  })

  it('never redirects a domain to itself', () => {
    setEnv('production', 'matters.news')
    expect(getDomainRedirects()).toEqual([])
  })

  it('does nothing outside of production', () => {
    setEnv('development', 'matters.icu')
    expect(getDomainRedirects()).toEqual([])
  })
})
