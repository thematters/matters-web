import { afterEach, describe, expect, it, vi } from 'vitest'

import { signinCallbackUrl, signupCallbackUrl } from './oauth'

describe('utils/oauth', () => {
  vi.stubEnv('NEXT_PUBLIC_SITE_DOMAIN', 'web-dev.matters.town')

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('should get signupCallbackUrl correctly', () => {
    expect(signupCallbackUrl('test+abc@matters.news', 'code')).toEqual(
      'https://web-dev.matters.town/callback/email-signup?email=test%2Babc%40matters.news&referral=code'
    )
    expect(signupCallbackUrl('email')).toEqual(
      'https://web-dev.matters.town/callback/email-signup?email=email'
    )
  })

  it('keeps email callback links on matters.icu when served there', () => {
    vi.stubGlobal('window', {
      location: { hostname: 'matters.icu', host: 'matters.icu' },
    })
    expect(signinCallbackUrl('user@example.com')).toEqual(
      'https://matters.icu/callback/email-signin?email=user%40example.com'
    )
    expect(signupCallbackUrl('user@example.com')).toEqual(
      'https://matters.icu/callback/email-signup?email=user%40example.com'
    )
  })

  it('uses NEXT_PUBLIC_SITE_DOMAIN on other hosts', () => {
    vi.stubGlobal('window', {
      location: { hostname: 'matters.town', host: 'matters.town' },
    })
    expect(signinCallbackUrl('user@example.com')).toEqual(
      'https://web-dev.matters.town/callback/email-signin?email=user%40example.com'
    )
  })
})
