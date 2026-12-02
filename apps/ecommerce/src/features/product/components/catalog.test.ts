import { describe, expect, it } from 'vitest'
import type { Product } from '@/features/product/domain'
import { applyCatalogFilters, EMPTY_FILTERS } from './catalog'
import { formatProductMeta, productBadge, withVariant } from './product-meta'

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
    expect(formatProductMeta(products[0])).toBe('3,2 g · Oro amarillo 18K')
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
    expect(v).toMatchObject({ id: 'a:45', title: 'a · 45 cm', price: 1_100_000, slug: 'a' })
    expect(withVariant(products[0], { id: '50', name: '50 cm' }).price).toBe(1_500_000)
  })
})
