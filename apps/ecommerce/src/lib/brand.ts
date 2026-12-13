/** Local brand files served from public/brand. No CMS involved: the header must not wait on a remote logo. */
export const BRAND = {
  logo: {
    src: '/brand/logotipo.svg',
    // Tight viewBox 771.74 x 195; INVICTUS cap = 102 units -> cap ~19 px (desktop) / ~15 px (mobile).
    desktop: { width: 142, height: 36 },
    mobile: { width: 115, height: 29 },
  },
  /** Schema.org logo: 1024x433 PNG, well above Google's 112 px minimum. Prefix with SITE_URL. */
  schemaLogo: '/brand/imagotipo-horizontal-color-1024.png',
} as const
