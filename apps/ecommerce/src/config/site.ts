import { SITE_URL as ENV_SITE_URL } from 'astro:env/client'

/** Absolute http(s) URL without trailing slashes. Throws, so a bad SITE_URL fails the build. */
export function normalizeSiteUrl(raw: string): string {
  const url = raw.trim().replace(/\/+$/, '')
  if (!/^https?:\/\/[^\s/]+/i.test(url)) {
    throw new Error(`SITE_URL must be an absolute http(s) URL, got "${raw}"`)
  }
  return url
}

/** Public origin of THIS environment: set SITE_URL in .env locally and as a build arg in deploys. */
export const SITE_URL = normalizeSiteUrl(ENV_SITE_URL)
/** Brand name + logo come from CMS Global (`getSiteSettings`). */
export const PHONE = '+573173045568'
export const WHATSAPP_NUMBER = '573173045568'
export const DEFAULT_CITY = 'Cali'
export const DEFAULT_REGION = 'Valle del Cauca'
export const DEFAULT_COUNTRY = 'Colombia'
/** Strapi i18n locale for storefront CMS requests */
export const CMS_LOCALE = 'es'
