// Production domains serving the same site and data. Each has its own API host
// (server.<domain>), because auth cookies are SameSite=Lax and scoped to it.
export const SITE_DOMAINS = ['matters.news', 'matters.icu', 'matters.town']

const isProd = () => process.env.NEXT_PUBLIC_RUNTIME_ENV === 'production'

const getCurrentHost = () =>
  typeof window === 'undefined' ? '' : window.location.host

const findSiteDomain = (host: string) => {
  const hostname = host.split(':')[0]
  return SITE_DOMAINS.find((d) => hostname === d || hostname.endsWith('.' + d))
}

/**
 * Point a Matters service URL (API, OAuth) to the domain the page is served on.
 * Only for production builds, so staging never calls production services.
 * SSR keeps the configured URL since cookies are forwarded explicitly there.
 */
export const toCurrentSiteDomain = (url: string) => {
  const { hostname } = new URL(url)
  const from = findSiteDomain(hostname)
  const to = findSiteDomain(getCurrentHost())

  if (!isProd() || !from || !to) {
    return url
  }
  return url.replace(hostname, hostname.slice(0, -from.length) + to)
}

/**
 * Host of login callback links. Stay on the domain the user is visiting,
 * because the OAuth state is kept in its localStorage.
 */
export const getCallbackSiteDomain = () => {
  const host = getCurrentHost()
  return isProd() && findSiteDomain(host)
    ? host
    : process.env.NEXT_PUBLIC_SITE_DOMAIN
}

/**
 * Whether a URL is safe to redirect to after login.
 */
export const isCurrentSiteUrl = (url: string) => {
  try {
    const { host, protocol } = new URL(url)
    return (
      /^https?:$/.test(protocol) &&
      [getCurrentHost(), process.env.NEXT_PUBLIC_SITE_DOMAIN].includes(host)
    )
  } catch {
    return false
  }
}

/**
 * Regex source matching the host of links to any of our domains.
 */
export const getSiteHostPattern = () => {
  const hosts = [
    process.env.NEXT_PUBLIC_SITE_DOMAIN || '',
    ...SITE_DOMAINS,
  ].filter(Boolean)
  return `(?:[a-zA-Z0-9-]+\\.)?(?:${hosts
    .map((host) => host.replace(/\./g, '\\.'))
    .join('|')})`
}
