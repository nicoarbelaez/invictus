import { computeFinalPrice, subtypesOf, type Product } from '@/features/product/domain'

export type GoldColor = 'yellow' | 'white' | 'rose'
export type SortKey = 'relevance' | 'price-asc' | 'price-desc' | 'newest'

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'relevance', label: 'Relevancia' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'newest', label: 'Novedades' },
]

// shortcut: fixed COP buckets, derive from catalog min/max once prices are real
export const PRICE_RANGES = [
  { value: 'under-1m', label: 'Hasta $1.000.000', min: 0, max: 1_000_000 },
  { value: '1m-2m', label: '$1.000.000 a $2.000.000', min: 1_000_000, max: 2_000_000 },
  { value: 'over-2m', label: 'Más de $2.000.000', min: 2_000_000, max: Infinity },
] as const

export type PriceRange = (typeof PRICE_RANGES)[number]['value']

export interface CatalogFilters {
  colors: GoldColor[]
  price: PriceRange | null
  sort: SortKey
}

export const EMPTY_FILTERS: CatalogFilters = { colors: [], price: null, sort: 'relevance' }

export function applyCatalogFilters(products: Product[], filters: CatalogFilters): Product[] {
  const range = PRICE_RANGES.find((r) => r.value === filters.price)

  const result = products.filter((p) => {
    if (
      filters.colors.length &&
      (!p.metal || !p.metal.color || !filters.colors.includes(p.metal.color))
    )
      return false
    if (range) {
      const price = computeFinalPrice(p)
      if (price < range.min || price >= range.max) return false
    }
    return true
  })

  if (filters.sort === 'price-asc')
    result.sort((a, b) => computeFinalPrice(a) - computeFinalPrice(b))
  if (filters.sort === 'price-desc')
    result.sort((a, b) => computeFinalPrice(b) - computeFinalPrice(a))
  // Stable sort keeps relevance order among new arrivals and among the rest.
  if (filters.sort === 'newest')
    result.sort((a, b) => Number(!!b.trust?.newArrival) - Number(!!a.trust?.newArrival))

  return result
}

/** "You might also like" for a category page: other categories only, featured first (stable). */
export function suggestFromOtherCategories(
  products: Product[],
  category: string,
  n = 4
): Product[] {
  const others = products.filter((p) => p.category !== category)
  return [
    ...others.filter((p) => p.trust?.featured),
    ...others.filter((p) => !p.trust?.featured),
  ].slice(0, n)
}

/** The pieces of one category, in the order they come (the repository sorts by name). */
export function productsForCategory(products: Product[], category: string): Product[] {
  return products.filter((p) => p.category === category)
}

export interface SubtypeChip {
  slug: string
  label: string
  count: number
  image?: string
}

/** Subtype chips of a category page: only subtypes with pieces, and only when there are two or more. */
export function subtypeChips(products: Product[], category: string): SubtypeChip[] {
  const chips = subtypesOf(category).flatMap((sub) => {
    const pieces = products.filter((p) => p.type && sub.types.includes(p.type))
    if (pieces.length === 0) return []
    return [
      { slug: sub.slug, label: sub.label, count: pieces.length, image: pieces[0].images?.[0]?.src },
    ]
  })
  return chips.length > 1 ? chips : []
}

/** The pieces of one subtype; unknown subtype slugs give none. */
export function productsForSubtype(products: Product[], category: string, slug: string): Product[] {
  const sub = subtypesOf(category).find((s) => s.slug === slug)
  return sub ? products.filter((p) => p.type && sub.types.includes(p.type)) : []
}

/** "Related" on a product page: same category first, then the rest, so the slots always fill. */
export function relatedProducts(products: Product[], product: Product, n = 4): Product[] {
  const others = products.filter((p) => p.id !== product.id)
  return [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, n)
}
