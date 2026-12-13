import { describe, expect, it } from 'vitest'
import { toCardProduct } from './card-product'
import type { Product } from './product.schema'
import { applyCatalogFilters, EMPTY_FILTERS } from '../components/catalog'
import { formatProductMeta, priceDisplay, productBadge } from '../components/product-meta'

const full: Product = {
  id: 'p1',
  slug: 'anillo-sol',
  title: 'Anillo Sol',
  description: 'Descripción larga. '.repeat(40),
  shortDescription: 'Anillo en oro 18K',
  images: [
    { src: 'invictus/a', alt: 'A' },
    { src: 'invictus/b', alt: 'B' },
    { src: 'invictus/c', alt: 'C' },
    { src: 'invictus/d', alt: 'D' },
  ],
  video: { src: 'https://res.cloudinary.com/x/video/upload/v1/clip.mp4', mime: 'video/mp4' },
  price: 1_500_000,
  discount: 0.1,
  metal: { material: 'gold', color: 'rose', karat: 18, weightGrams: 3.2 },
  gemstone: { name: 'Circón', type: 'synthetic', cut: 'brillante', carat: 0.5 },
  type: 'anillo',
  measures: { length: 18 } as Product['measures'],
  weave: 'cable',
  commercial: { sku: 'SKU-1', soldOut: false, stockText: 'Quedan 3', deliveryText: 'En 3 días' },
  trust: { certificate: 'GIA', warrantyMonths: 12, newArrival: true, featured: true },
  variants: [
    { id: 'v1', name: 'Talla 6', price: 1_600_000, active: true, images: [{ src: 'x', alt: '' }] },
    { id: 'v2', name: 'Talla 7', active: false, sku: 'S7', weightGrams: 3.5 },
  ],
  category: 'anillos',
  categoryLabel: 'Anillos',
  collection: 'Sol',
  tags: ['oro', 'sol', 'regalo'],
}

describe('toCardProduct', () => {
  const card = toCardProduct(full)

  it('keeps what cards, filters, sort, wishlist and add to cart read', () => {
    expect(card).toMatchObject({
      id: 'p1',
      slug: 'anillo-sol',
      title: 'Anillo Sol',
      shortDescription: 'Anillo en oro 18K',
      price: 1_500_000,
      discount: 0.1,
      metal: full.metal,
      category: 'anillos',
      commercial: { soldOut: false },
      trust: { featured: true, newArrival: true },
    })
    expect(card.images).toEqual(full.images.slice(0, 2))
    expect(card.variants).toEqual([
      { id: 'v1', name: 'Talla 6', price: 1_600_000, active: true },
      { id: 'v2', name: 'Talla 7', price: undefined, active: false },
    ])
  })

  it('drops the heavy rest', () => {
    expect(card.description).toBe('Anillo en oro 18K')
    for (const key of [
      'video',
      'gemstone',
      'type',
      'measures',
      'weave',
      'collection',
      'tags',
      'categoryLabel',
    ]) {
      expect(card).not.toHaveProperty(key, expect.anything())
    }
    expect(card.commercial).toEqual({ soldOut: false })
    expect(card.trust).not.toHaveProperty('certificate', expect.anything())
    expect(JSON.stringify(card).length).toBeLessThan(JSON.stringify(full).length / 2)
  })

  it('behaves the same through filters, sort and card helpers', () => {
    const other: Product = { ...full, id: 'p2', price: 500_000, discount: undefined, trust: {} }
    const filters = { ...EMPTY_FILTERS, colors: ['rose' as const], sort: 'price-asc' as const }
    const ids = (list: Product[]) => applyCatalogFilters(list, filters).map((p) => p.id)

    expect(ids([full, other].map(toCardProduct))).toEqual(ids([full, other]))
    expect(
      applyCatalogFilters([full, other].map(toCardProduct), { ...EMPTY_FILTERS, sort: 'newest' })[0]
        .id
    ).toBe('p1')
    expect(priceDisplay(card)).toEqual(priceDisplay(full))
    expect(formatProductMeta(card)).toBe(formatProductMeta(full))
    expect(productBadge(card)).toBe(productBadge(full))
  })
})
