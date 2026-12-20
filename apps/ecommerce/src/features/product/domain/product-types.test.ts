import { describe, expect, it } from 'vitest'
import { specRows, variantLabel, withVariant } from '../components/product-meta'
import { ProductSchema, type Product } from './product.schema'
import {
  CATEGORIES,
  PRODUCT_TYPES,
  PRODUCT_TYPE_IDS,
  categoryOf,
  subtypesOf,
} from './product-types'

const chain: Product = {
  id: 'c',
  slug: 'c',
  title: 'Cadena',
  description: '',
  images: [{ src: '/a.svg', alt: '' }],
  price: 1_000_000,
  type: 'cadena',
  metal: { material: 'gold', color: 'yellow', karat: 18, weightGrams: 3.2 },
  measures: { lengthCm: 50, widthMm: 2 },
  weave: 'gucci',
  commercial: { sku: 'C-50' },
}

describe('product types', () => {
  it('puts every type in exactly one category', () => {
    for (const type of PRODUCT_TYPE_IDS) {
      const matches = CATEGORIES.filter((c) => c.slug === PRODUCT_TYPES[type].category)
      expect(matches, type).toEqual([categoryOf(type)])
    }
    expect(new Set(CATEGORIES.map((c) => c.slug)).size).toBe(CATEGORIES.length)
    expect(categoryOf(undefined).slug).toBe('otros')
  })

  it('keeps only otros out of the main menu', () => {
    const secondary = CATEGORIES.filter((c) => c.isMain === false).map((c) => c.slug)
    expect(secondary).toEqual(['otros'])
  })

  it('has no Broches category: brooch pieces (a CMS type) fall into Otros', () => {
    expect(CATEGORIES.map((c) => c.slug)).not.toContain('broches')
    expect(categoryOf('broche').slug).toBe('otros')
  })

  it('groups anklets and woven bracelets under Pulseras: five main categories', () => {
    expect(CATEGORIES.filter((c) => c.isMain).map((c) => c.slug)).toEqual([
      'anillos',
      'cadenas',
      'pulseras',
      'aretes',
      'dijes',
    ])
    expect(categoryOf('tobillera').slug).toBe('pulseras')
    expect(categoryOf('manilla_tejida').slug).toBe('pulseras')
  })

  it('lists subtypes in registry order, only for categories with several types', () => {
    expect(subtypesOf('aretes').map((s) => [s.slug, s.label])).toEqual([
      ['topos', 'Topos'],
      ['candongas', 'Candongas'],
      ['colgantes', 'Colgantes'],
    ])
    expect(subtypesOf('pulseras').map((s) => s.slug)).toEqual([
      'eslabones',
      'tobilleras',
      'manillas',
    ])
    expect(subtypesOf('pulseras')[2].types).toEqual(['manilla_tejida'])
    expect(subtypesOf('anillos')).toEqual([])
    expect(subtypesOf('otros')).toEqual([])
  })

  it('shows the selected variant values and inherits the rest', () => {
    const selected = withVariant(chain, {
      id: '60',
      name: '60 cm',
      sku: 'C-60',
      price: 1_200_000,
      weightGrams: 3.9,
      measures: { lengthCm: 60 },
    })
    expect(specRows(selected)).toEqual([
      ['Material', 'Oro amarillo 18K'],
      ['Peso', '3,9 g'],
      ['Largo', '60 cm'],
      ['Ancho', '2 mm'],
      ['Tejido', 'Gucci'],
      ['Referencia', 'C-60'],
    ])
    expect(selected.price).toBe(1_200_000)
    expect(chain.measures).toEqual({ lengthCm: 50, widthMm: 2 })
  })

  it('marks only the sold out variant as sold out', () => {
    const v = withVariant(chain, { id: '45', name: '45 cm', stockQuantity: 0 })
    expect(v.commercial).toMatchObject({ soldOut: true, inStock: false, sku: 'C-50' })
  })

  it('rejects repeated variant ids, which would merge cart lines', () => {
    const variants = [
      { id: 'A', name: '45 cm' },
      { id: 'A', name: '60 cm' },
    ]
    expect(ProductSchema.safeParse({ ...chain, variants }).success).toBe(false)
  })

  it('keeps the variant weight on a piece without metal', () => {
    const woven: Product = { ...chain, type: 'manilla_tejida', metal: undefined, weave: undefined }
    const selected = withVariant(woven, { id: 'v', name: 'v', weightGrams: 4 })
    expect(specRows(selected)).toContainEqual(['Peso', '4 g'])
  })

  it('names the selector after the type', () => {
    expect(variantLabel(chain)).toBe('Largo')
    expect(variantLabel({ type: 'anillo' })).toBe('Talla')
    expect(variantLabel({})).toBe('Opción')
  })

  it('does not call other metals gold', () => {
    expect(specRows({ ...chain, metal: { material: 'silver' } })[0]).toEqual(['Material', 'Plata'])
  })

  it('rejects fields the type does not declare, on product and variant', () => {
    expect(ProductSchema.safeParse(chain).success).toBe(true)
    expect(ProductSchema.safeParse({ ...chain, measures: { ringSize: 7 } }).success).toBe(false)
    const bad = { ...chain, variants: [{ id: 'v', name: 'v', measures: { ringSize: 7 } }] }
    expect(ProductSchema.safeParse(bad).success).toBe(false)
  })
})
