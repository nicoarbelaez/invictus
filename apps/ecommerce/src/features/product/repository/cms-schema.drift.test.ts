// Fails when the Strapi schema and the storefront registry drift apart.
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { cms } from '@/lib/cms/client'
import { PRODUCT_TYPES, PRODUCT_TYPE_IDS, type FieldKey } from '@/features/product/domain'
import { CmsProductRepository, SPEC_FIELDS, VARIANT_LISTS } from './cms.repository'

vi.mock('@/lib/cms/client', () => ({ cms: { productos: { find: vi.fn() } } }))

type Attribute = {
  enum?: string[]
  component?: string
  conditions?: { visible: { in: [{ var: string }, string[]] } }
}

const CMS = path.resolve(__dirname, '../../../../../cms/src')

// Loaded by a computed path: a static import would typecheck CMS code with this app's tsconfig.
const {
  findRepeatedVariantId,
}: {
  findRepeatedVariantId: (tipo: string, data: Record<string, unknown>) => string | undefined
} = await import(/* @vite-ignore */ path.join(CMS, 'variant-ids.ts'))
const read = (file: string): { attributes: Record<string, Attribute> } =>
  JSON.parse(readFileSync(path.join(CMS, file), 'utf-8'))

const { attributes } = read('api/producto/content-types/producto/schema.json')
const labels = PRODUCT_TYPE_IDS.map((id) => PRODUCT_TYPES[id].label)
const visibleFor = (name: string) => attributes[name]?.conditions?.visible.in[1]
const labelsWhere = (test: (id: (typeof PRODUCT_TYPE_IDS)[number]) => boolean) =>
  PRODUCT_TYPE_IDS.filter(test).map((id) => PRODUCT_TYPES[id].label)

describe('CMS schema drift', () => {
  it('producto has the Video media field the storefront reads', () => {
    expect(attributes.Video).toMatchObject({ type: 'media', multiple: false })
  })

  it('reel has the keys reels.ts reads', () => {
    const reel = read('api/reel/content-types/reel/schema.json').attributes
    for (const key of ['Video', 'Portada', 'Texto', 'Url', 'Orden', 'Producto'])
      expect(reel).toHaveProperty(key)
  })

  it('Tipo enum equals the registry labels', () => {
    expect(attributes.Tipo.enum).toEqual(labels)
  })

  it.each(Object.entries(SPEC_FIELDS))('%s is visible for the types declaring it', (key, name) => {
    expect(visibleFor(name)).toEqual(
      labelsWhere((id) =>
        (PRODUCT_TYPES[id].fields as readonly FieldKey[]).includes(key as FieldKey)
      )
    )
  })

  const lists = [...new Set(Object.values(VARIANT_LISTS).map(([list]) => list))]

  it.each(lists)('%s is visible for the types that read it', (list) => {
    expect(visibleFor(list)).toEqual(labelsWhere((id) => VARIANT_LISTS[id][0] === list))
  })

  it('puts every type in exactly one variant list', () => {
    const variantAttributes = Object.keys(attributes).filter((name) =>
      attributes[name].component?.startsWith('catalogo.variante-')
    )
    expect(variantAttributes.sort()).toEqual([...lists].sort())
    expect(variantAttributes.flatMap((name) => visibleFor(name)).sort()).toEqual([...labels].sort())
  })

  it('gives every `in` condition an array', () => {
    const components = readdirSync(path.join(CMS, 'components/catalogo'))
    const schemas = [
      attributes,
      ...components.map((file) => read(`components/catalogo/${file}`).attributes),
    ]
    for (const schema of schemas)
      for (const { conditions } of Object.values(schema))
        if (conditions) expect(Array.isArray(conditions.visible.in[1])).toBe(true)
  })

  const rows = [
    { Referencia: ' AB 1 ' },
    { Nombre: 'Ñandú Grande' },
    { Talla: '7.50', LargoCm: '45.00', DiametroMm: 5, AltoMm: 12 },
    { Nombre: '  ', Talla: 6, LargoCm: 50.5, DiametroMm: '3.0', AltoMm: '8' },
  ]

  it.each(labels)('derives the same variant ids as the CMS for %s', async (Tipo) => {
    const type = PRODUCT_TYPE_IDS.find((id) => PRODUCT_TYPES[id].label === Tipo)!
    const list = VARIANT_LISTS[type][0]
    for (const row of rows) {
      const expected = findRepeatedVariantId(Tipo, { [list]: [row, row] })
      // No id in the CMS: the row has nothing to compare (the storefront numbers it).
      if (!expected) continue
      vi.mocked(cms.productos.find).mockResolvedValue([
        {
          documentId: 'd',
          Tipo,
          Nombre: 'N',
          Slug: 's',
          Descripcion: 'D',
          Precio: '1',
          Imagenes: [{ url: 'u' }],
          [list]: [row],
        },
      ] as never)
      const product = await new CmsProductRepository().getProductBySlug('s')
      expect(product?.variants?.[0].id).toBe(expected)
    }
  })
})

describe('CMS banner drift', () => {
  it('carrusel-de-banner has the keys banner-slides.ts reads', () => {
    const banner = read('components/componentes/carrusel-de-banner.json').attributes
    for (const key of ['Imagen', 'ImagenMovil', 'Titulo', 'Texto', 'TextoBoton', 'Enlace'])
      expect(banner).toHaveProperty(key)
  })
})

describe('CMS social profiles drift', () => {
  it('red-social has the keys social-profiles.ts reads, Global has RedesSociales', () => {
    const red = read('components/componentes/red-social.json').attributes
    for (const key of ['Red', 'Usuario', 'Nombre', 'Bio']) expect(red).toHaveProperty(key)
    expect(red.Red.enum).toEqual(['Instagram', 'TikTok'])
    expect(read('api/global/content-types/global/schema.json').attributes).toHaveProperty(
      'RedesSociales'
    )
  })
})
