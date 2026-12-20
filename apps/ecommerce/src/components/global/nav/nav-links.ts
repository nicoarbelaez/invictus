export interface NavCategory {
  label: string
  href: string
  /** 800w category photo (public/categories); the 400w sibling sits next to it. */
  image?: string
  /** Subtype links (Topos, Candongas…) shown under the category. */
  children?: { label: string; href: string }[]
}

/** Full catalog page, built at build time. */
export const CATALOG_HREF = '/catalog'

/** Page owned by the home unit (DESIGN.md §5 "Compramos tu oro"). */
export const GOLD_BUYING_HREF = '/sell-your-gold'

export const ABOUT_HREF = '/about'

export const WISHLIST_HREF = '/wishlist'

export interface NavService {
  label: string
  href: string
  description: string
}

/** Services menu (desktop panel and mobile sidebar). Add new services here. */
export const SERVICES: NavService[] = [
  {
    label: 'Compramos tu oro',
    href: GOLD_BUYING_HREF,
    description: 'Cotizamos tus piezas de oro por WhatsApp.',
  },
]

export const isJewelryPath = (path: string) =>
  path === CATALOG_HREF || path.startsWith('/category/')

export const isServicePath = (path: string) => SERVICES.some((s) => s.href === path)
