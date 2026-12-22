// Domains that send visitors to the primary site domain
const REDIRECTED_DOMAINS = ['matters.news']

/**
 * Temporary (307) redirects, so browsers don't cache them if the primary
 * domain changes again. Path and query are kept.
 */
export const getDomainRedirects = () => {
  const siteDomain = process.env.NEXT_PUBLIC_SITE_DOMAIN

  if (process.env.NEXT_PUBLIC_RUNTIME_ENV !== 'production' || !siteDomain) {
    return []
  }

  return REDIRECTED_DOMAINS.filter((domain) => domain !== siteDomain).map(
    (domain) => ({
      source: '/:path*',
      has: [{ type: 'host' as const, value: domain.replace(/\./g, '\\.') }],
      destination: `https://${siteDomain}/:path*`,
      permanent: false,
    })
  )
}
