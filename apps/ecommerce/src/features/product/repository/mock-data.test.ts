import { describe, expect, it } from 'vitest'
import { specRows, withVariant } from '../components/product-meta'
import {
  CATEGORIES,
  FIELDS,
  PRODUCT_TYPES,
  ProductSchema,
  categoryOf,
  getProductType,
} from '../domain'
import { MOCK_PRODUCTS } from './mock.data'
import { MockProductRepository } from './mock.repository'

const bySlug = (slug: string) => MOCK_PRODUCTS.find((p) => p.slug === slug)!

describe('mock catalog', () => {
  it.each(MOCK_PRODUCTS.map((p) => [p.slug, p] as const))('%s is valid', (_, product) => {
    const result = ProductSchema.safeParse(product)
    expect(result.error?.issues).toBeUndefined()
    expect(product.type).toBeDefined()
    const { slug, label } = categoryOf(product.type)
    expect(product).toMatchObject({ category: slug, categoryLabel: label })

    const { selector } = getProductType(product.type)
    for (const variant of [undefined, ...(product.variants ?? [])]) {
      const rows = specRows(withVariant(product, variant))
      const labels = rows.map(([label]) => label)
      expect(labels).toEqual(expect.arrayContaining(['Material', 'Peso', 'Referencia']))
      if (selector && product.variants) expect(labels).toContain(FIELDS[selector].label)
      for (const [, value] of rows) expect(value).not.toMatch(/undefined|NaN|object/)
    }
  })

  it('covers the jewelry types added with variants', () => {
    const types = new Set(MOCK_PRODUCTS.map((p) => p.type))
    for (const type of ['topo', 'candonga', 'tobillera', 'manilla_tejida', 'broche'] as const) {
      expect(types, PRODUCT_TYPES[type].label).toContain(type)
    }
  })

  it('changes length, weight, SKU and price across the Gucci chain lengths', () => {
    const chain = bySlug('cadena-gucci-50')
    const selected = chain.variants!.map((v) => withVariant(chain, v))
    expect(selected.map((p) => p.measures?.lengthCm)).toEqual([45, 50, 60])
    for (const values of <unknown[][]>[
      selected.map((p) => specRows(p).find(([label]) => label === 'Peso')?.[1]),
      selected.map((p) => p.commercial?.sku),
      selected.map((p) => p.price),
    ]) {
      expect(new Set(values).size).toBe(3)
    }
  })

  it('keeps both clasp models in one secondary category', () => {
    const clasps = MOCK_PRODUCTS.filter((p) => p.type === 'broche')
    expect(clasps.map((p) => p.clasp).sort()).toEqual(['candado', 'reasa'])
    expect(new Set(clasps.map((p) => p.category))).toEqual(new Set(['broches']))
    expect(CATEGORIES.find((c) => c.slug === 'broches')?.isMain).toBe(false)
  })

  it('serves the hardcoded categories', async () => {
    await expect(new MockProductRepository().getCategories()).resolves.toEqual(CATEGORIES)
  })
})
