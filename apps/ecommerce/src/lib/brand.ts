/** Local brand files served from public/brand. No CMS involved: the header must not wait on a remote logo. */
export const BRAND = {
  logo: {
    src: '/brand/logotipo.svg',
    // Tight viewBox 771.74 x 195; INVICTUS cap = 102 units -> cap ~19 px (desktop) / ~15 px (mobile).
    desktop: { width: 142, height: 36 },
    mobile: { width: 115, height: 29 },
    /** Brand `-color-oscuro` version for the dark theme: thinner, wider-spaced letters (viewBox 796.24 x 195). */
    dark: {
      src: '/brand/logotipo-oscuro.svg',
      desktop: { width: 147, height: 36 },
      mobile: { width: 118, height: 29 },
    },
  },
  /**
   * Wolf + wordmark (viewBox 1252.41 x 530) for the mobile sidebar header; loads only when it opens.
   * 164 px (compared with 140 and 188): the wordmark (61% of the width, ~100 px) stays just below the
   * 115 px bar logo, so the bar leads. Brand guide minimum for this logo: 140 px wide.
   */
  imagotipo: {
    src: '/brand/imagotipo-horizontal.svg',
    width: 164,
    height: 69,
    /** Dark-background version (viewBox 1276.91 x 530), same height. */
    dark: { src: '/brand/imagotipo-horizontal-oscuro.svg', width: 166, height: 69 },
  },
  /** Schema.org logo: 1024x433 PNG, well above Google's 112 px minimum. Prefix with SITE_URL. */
  schemaLogo: '/brand/imagotipo-horizontal-color-1024.png',
} as const

interface ImagotipoAsset {
  src: string
  width: number
  height: number
}

/** Every file that shows the wolf. A season may swap any of them (see `Season.theme.brand`). */
export interface BrandAssets {
  /** Wolf on a white rounded square: the SVG favicon and the reel phone avatar. */
  isotipo: string
  /** Horizontal imagotipo (footer, mobile sidebar); `dark` is the `-oscuro` file. */
  imagotipo: ImagotipoAsset & { dark: ImagotipoAsset }
  /** Vertical imagotipo: the social profile avatar. */
  imagotipoVertical: string
  favicons: { png16: string; png32: string; appleTouch: string }
}

export const DEFAULT_BRAND_ASSETS: BrandAssets = {
  isotipo: '/icon.svg',
  imagotipo: BRAND.imagotipo,
  imagotipoVertical: '/brand/imagotipo-vertical.svg',
  favicons: {
    png16: '/favicon-16x16.png',
    png32: '/favicon-32x32.png',
    appleTouch: '/apple-touch-icon.png',
  },
}
