// Alternative production domain, used when matters.town is unavailable
export const SITE_DOMAIN_TLD_ALT =
  process.env.NEXT_PUBLIC_SITE_DOMAIN_TLD_ALT || 'matters.icu'

export const isAltSiteDomainHost = (host: string) => {
  const hostname = host.split(':')[0]
  return (
    hostname === SITE_DOMAIN_TLD_ALT ||
    hostname.endsWith('.' + SITE_DOMAIN_TLD_ALT)
  )
}
