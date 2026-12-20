import { describe, expect, it } from 'vitest'
import type { Product } from '@/features/product/domain'
import {
  applyCatalogFilters,
  EMPTY_FILTERS,
  productsForCategory,
  productsForSubtype,
  subtypeChips,
  relatedProducts,
  suggestFromOtherCategories,
} from './catalog'
import {
  formatProductMeta,
  priceDisplay,
  productBadge,
  productMetaParts,
  withVariant,
} from './product-meta'

const make = (
  id: string,
  price: number,
  color: 'yellow' | 'white' | 'rose',
  extra = {}
): Product => ({
  id,
  slug: id,
  title: id,
  description: '',
  images: [{ src: '/a.svg', alt: '' }],
  price,
  metal: { material: 'gold', color, karat: 18, weightGrams: 3.2 },
  ...extra,
})

const products = [
  make('a', 1_500_000, 'yellow'),
  make('b', 900_000, 'white', { trust: { newArrival: true } }),
  make('c', 2_500_000, 'rose'),
]

const ids = (list: Product[]) => list.map((p) => p.id)

describe('applyCatalogFilters', () => {
  it('keeps relevance order with no filters', () => {
    expect(ids(applyCatalogFilters(products, EMPTY_FILTERS))).toEqual(['a', 'b', 'c'])
  })

  it('filters by gold color and price range', () => {
    expect(
      ids(applyCatalogFilters(products, { ...EMPTY_FILTERS, colors: ['yellow', 'rose'] }))
    ).toEqual(['a', 'c'])
    expect(ids(applyCatalogFilters(products, { ...EMPTY_FILTERS, price: '1m-2m' }))).toEqual(['a'])
  })

  it('sorts by price and newest without mutating the input', () => {
    expect(ids(applyCatalogFilters(products, { ...EMPTY_FILTERS, sort: 'price-asc' }))).toEqual([
      'b',
      'a',
      'c',
    ])
    expect(ids(applyCatalogFilters(products, { ...EMPTY_FILTERS, sort: 'price-desc' }))).toEqual([
      'c',
      'a',
      'b',
    ])
    expect(ids(applyCatalogFilters(products, { ...EMPTY_FILTERS, sort: 'newest' }))).toEqual([
      'b',
      'a',
      'c',
    ])
    expect(ids(products)).toEqual(['a', 'b', 'c'])
  })
})

describe('product meta', () => {
  it('formats weight and gold with a Spanish decimal comma', () => {
    expect(productMetaParts(products[0])).toEqual(['3,2 g', 'Oro amarillo 18K'])
    // Plain text (WhatsApp): no middle dot.
    expect(formatProductMeta(products[0])).toBe('3,2 g - Oro amarillo 18K')
  })

  it('shows one badge, sold out first', () => {
    expect(
      productBadge(
        make('x', 1, 'yellow', { trust: { newArrival: true }, commercial: { soldOut: true } })
      )
    ).toBe('Agotado')
    expect(productBadge(products[1])).toBe('Nuevo')
    expect(productBadge(products[0])).toBeNull()
  })

  it('gives each variant its own cart id, title and price', () => {
    const v = withVariant(products[0], { id: '45', name: '45 cm', price: 1_100_000 })
    expect(v).toMatchObject({ id: 'a:45', title: 'a, 45 cm', price: 1_100_000, slug: 'a' })
    expect(withVariant(products[0], { id: '50', name: '50 cm' }).price).toBe(1_500_000)
  })

  it('shows final price, struck original and one discount badge text', () => {
    const d = priceDisplay({ price: 2_080_000, discount: 0.15 })
    expect(d).toEqual({ final: 1_768_000, original: 2_080_000, badge: '-15 %' })
    expect(priceDisplay({ price: 1_000_000, discount: 0.125 }).badge).toBe('-12,5 %')
    expect(priceDisplay({ price: 1_500_000 })).toEqual({
      final: 1_500_000,
      original: null,
      badge: null,
    })
  })
})

describe('suggestFromOtherCategories', () => {
  const item = (id: string, category: string, featured = false) =>
    make(id, 1, 'yellow', { category, ...(featured && { trust: { featured: true } }) })
  const all = [
    item('a1', 'aretes'),
    item('p1', 'pulseras'),
    item('c1', 'collares'),
    item('c2', 'collares', true),
    item('a2', 'aretes', true),
    item('p2', 'pulseras'),
    item('p3', 'pulseras'),
  ]

  it('excludes the category, puts featured first, keeps input order, caps at n', () => {
    expect(ids(suggestFromOtherCategories(all, 'aretes'))).toEqual(['c2', 'p1', 'c1', 'p2'])
    expect(ids(suggestFromOtherCategories(all, 'aretes', 2))).toEqual(['c2', 'p1'])
  })

  it('returns [] for empty input', () => {
    expect(suggestFromOtherCategories([], 'aretes')).toEqual([])
  })
})

describe('productsForCategory', () => {
  const inCategory = [
    make('a', 1, 'yellow', { category: 'cadenas' }),
    make('b', 1, 'white', { category: 'anillos' }),
    make('c', 1, 'rose', { category: 'cadenas' }),
  ]

  it('keeps only that category, in the input order', () => {
    expect(ids(productsForCategory(inCategory, 'cadenas'))).toEqual(['a', 'c'])
  })

  it('is empty for a category with no pieces or an unknown slug, never throws', () => {
    expect(productsForCategory(inCategory, 'otros')).toEqual([])
    expect(productsForCategory(inCategory, 'nope')).toEqual([])
    expect(productsForCategory([], 'cadenas')).toEqual([])
  })

  it('does not mutate the list it filters', () => {
    const copy = [...inCategory]
    productsForCategory(inCategory, 'cadenas')
    expect(inCategory).toEqual(copy)
  })
})

describe('relatedProducts', () => {
  const all = [
    make('a', 1, 'yellow', { category: 'cadenas' }),
    make('b', 1, 'white', { category: 'anillos' }),
    make('c', 1, 'rose', { category: 'cadenas' }),
    make('d', 1, 'yellow', { category: 'dijes' }),
    make('e', 1, 'yellow', { category: 'cadenas' }),
    make('f', 1, 'yellow', { category: 'aretes' }),
  ]

  it('puts the same category first, then the rest, never the product itself', () => {
    expect(ids(relatedProducts(all, all[0]))).toEqual(['c', 'e', 'b', 'd'])
  })

  it('always tries to fill the slots from the rest of the catalog', () => {
    expect(ids(relatedProducts(all, all[3]))).toEqual(['a', 'b', 'c', 'e'])
    expect(ids(relatedProducts(all, all[3], 5))).toHaveLength(5)
  })

  it('returns fewer when the catalog is small, and [] when it only has the product', () => {
    expect(ids(relatedProducts(all.slice(0, 2), all[0]))).toEqual(['b'])
    expect(relatedProducts([all[0]], all[0])).toEqual([])
  })
})

describe('subtypes', () => {
  const piece = (id: string, type: Product['type']): Product => ({
    id,
    slug: id,
    title: id,
    description: '',
    images: [{ src: `/${id}.webp`, alt: '' }],
    price: 1,
    type,
    category: 'aretes',
  })
  const earrings = [piece('t1', 'topo'), piece('c1', 'candonga'), piece('t2', 'topo')]

  it('gives one chip per subtype with pieces, with count and first image', () => {
    expect(subtypeChips(earrings, 'aretes')).toEqual([
      { slug: 'topos', label: 'Topos', count: 2, image: '/t1.webp' },
      { slug: 'candongas', label: 'Candongas', count: 1, image: '/c1.webp' },
    ])
  })

  it('shows no chips when only one subtype has pieces', () => {
    expect(subtypeChips([piece('t1', 'topo')], 'aretes')).toEqual([])
    expect(subtypeChips(earrings, 'anillos')).toEqual([])
  })

  it('keeps only the pieces of one subtype', () => {
    expect(productsForSubtype(earrings, 'aretes', 'topos').map((p) => p.id)).toEqual(['t1', 't2'])
    expect(productsForSubtype(earrings, 'aretes', 'nope')).toEqual([])
  })
})
