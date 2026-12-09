/**
 * Site-level schema.org nodes (business, website, organization). Pure on purpose: every URL is
 * built from `siteUrl`, so each environment (local, staging, production) emits its own domain.
 * Page-level nodes (WebPage, Product) stay in base-head.astro.
 */
export interface SiteSchemaInput {
  siteUrl: string
  siteName: string
  /** Site-wide description (CMS Global), not the current page's. */
  description: string
  /** Site-wide default image, not the current page's share image. */
  image: string
  logoUrl: string | null
  phone: string
  whatsappNumber: string
  city: string
  region: string
  country: string
  /** Social profile URLs from the CMS (Instagram, TikTok...). */
  socialUrls: string[]
}

export function buildSiteSchema(i: SiteSchemaInput) {
  const sameAs = [...new Set([`https://wa.me/${i.whatsappNumber}`, ...i.socialUrls])]

  const business = {
    '@type': ['JewelryStore', 'LocalBusiness'],
    '@id': `${i.siteUrl}/#business`,
    name: i.siteName,
    description: i.description,
    url: i.siteUrl,
    image: i.image,
    logo: i.logoUrl,
    telephone: i.phone,
    priceRange: '$$$',
    sameAs,
    address: {
      '@type': 'PostalAddress',
      addressLocality: i.city,
      addressRegion: i.region,
      addressCountry: 'CO',
    },
    areaServed: [
      { '@type': 'City', name: i.city },
      { '@type': 'Country', name: i.country },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Joyas en Oro 18K',
      itemListElement: ['Cadenas', 'Dijes', 'Aretes', 'Pulseras'].map((name) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Product', name: `${name} de Oro 18K` },
      })),
    },
  }

  // No SearchAction: the storefront has no /search route to point it at.
  const website = {
    '@type': 'WebSite',
    '@id': `${i.siteUrl}/#website`,
    url: i.siteUrl,
    name: i.siteName,
    inLanguage: 'es-CO',
  }

  const organization = {
    '@type': 'Organization',
    '@id': `${i.siteUrl}/#organization`,
    name: i.siteName,
    url: i.siteUrl,
    logo: { '@type': 'ImageObject', url: i.logoUrl },
    sameAs,
  }

  return { business, website, organization }
}
