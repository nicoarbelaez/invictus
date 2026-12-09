import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cms } from '@/lib/cms/client'
import { specRows, withVariant } from '@/features/product/components/product-meta'
import { CATEGORIES } from '@/features/product/domain'
import { CmsProductRepository } from './cms.repository'

vi.mock('@/lib/cms/client', () => ({ cms: { productos: { find: vi.fn() } } }))

const repository = new CmsProductRepository()

const media = (n: number, mime = 'image/jpeg') => ({ url: `https://img/${n}`, mime })

const entity = (extra: Record<string, unknown> = {}) => ({
  documentId: 'doc-1',
  Tipo: 'Cadena',
  Nombre: 'Cadena',
  Slug: 'cadena',
  Descripcion: 'Cadena de oro',
  Precio: '1000000',
  Imagenes: [media(1)],
  ...extra,
})

async function load(extra?: Record<string, unknown>) {
  vi.mocked(cms.productos.find).mockResolvedValue([entity(extra)] as never)
  return (await repository.getProductBySlug('cadena'))!
}

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.mocked(cms.productos.find).mockReset()
  vi.unstubAllEnvs()
})

describe('CmsProductRepository mapping', () => {
  it('maps the optional product Video and populates it', async () => {
    const product = await load({ Video: { url: 'https://vid/1.mp4', mime: 'video/mp4' } })
    expect(product.video).toEqual({ src: 'https://vid/1.mp4', mime: 'video/mp4' })
    expect(vi.mocked(cms.productos.find).mock.calls[0][0]?.populate).toHaveProperty('Video')
  })

  it('maps a product without Video as before', async () => {
    const product = await load({ Video: null })
    expect(product.video).toBeUndefined()
    expect(product.images).toEqual([{ src: 'https://img/1', alt: 'Cadena', isVideo: false }])
  })

  it('maps the flat fields, dropping stray and empty values', async () => {
    const product = await load({
      Referencia: 'C-1',
      Descuento: 25,
      Stock: 3,
      LargoCm: '50.00',
      AnchoMm: 0,
      GrosorMm: 1.2,
      TallaAnillo: 7,
      Broche: 'Candado',
      Tejido: 'Lomo de corvina',
      Cierre: 'Presión',
      Ajustable: true,
      Certificado: 'IGI',
      GarantiaMeses: 12,
      Destacado: true,
      Nuevo: false,
    })
    expect(product).toMatchObject({
      type: 'cadena',
      title: 'Cadena',
      price: 1_000_000,
      discount: 0.25,
      category: 'cadenas',
      categoryLabel: 'Cadenas',
      commercial: { sku: 'C-1', stockQuantity: 3, inStock: true, soldOut: false },
      trust: { certificate: 'IGI', warrantyMonths: 12, featured: true, newArrival: false },
    })
    expect(product.measures).toEqual({ lengthCm: 50, thicknessMm: 1.2 })
    expect(product.closure).toBeUndefined()
    expect(product.adjustable).toBeUndefined()
    expect(specRows(product)).toEqual(
      expect.arrayContaining([
        ['Tejido', 'Lomo de corvina'],
        ['Broche', 'Candado'],
      ])
    )
  })

  it('treats an empty Stock as untracked and zero as sold out', async () => {
    expect((await load({ Stock: null })).commercial).toEqual({ sku: undefined })
    expect((await load({ Stock: 0 })).commercial).toMatchObject({ soldOut: true, inStock: false })
  })

  it('defaults a missing or unknown Tipo to "otro"', async () => {
    expect((await load({ Tipo: null })).type).toBe('otro')
    expect((await load({ Tipo: 'Corona' })).type).toBe('otro')
  })

  it('reads only the variant list of the current Tipo', async () => {
    const { variants } = await load({
      Tipo: 'Manilla tejida',
      Material: 'Oro 18K',
      VariantesLargo: [{ LargoCm: 99 }],
      VariantesManilla: [
        { LargoCm: '45.00', ColorHilo: 'rojo', ColorMetal: 'Rosa', Stock: null, Activa: true },
        {
          Nombre: 'Larga',
          Referencia: ' M-60 ',
          LargoCm: 60,
          Precio: '1200000',
          PesoGramos: 4.5,
          Stock: 0,
          Activa: false,
          Imagenes: [media(9, 'video/mp4')],
        },
      ],
    })
    expect(variants).toHaveLength(2)
    expect(variants?.[0]).toMatchObject({
      id: '45-cm',
      name: '45 cm',
      measures: { lengthCm: 45 },
      threadColor: 'rojo',
      color: 'rose',
    })
    expect(variants?.[0].sku).toBeUndefined()
    expect(variants?.[0].price).toBeUndefined()
    expect(variants?.[0].stockQuantity).toBeUndefined()
    expect(variants?.[0].active).toBeUndefined()
    expect(variants?.[0].images).toBeUndefined()
    expect(variants?.[1]).toMatchObject({
      id: 'M-60',
      sku: 'M-60',
      name: 'Larga',
      price: 1_200_000,
      weightGrams: 4.5,
      stockQuantity: 0,
      active: false,
      images: [{ src: 'https://img/9', alt: 'Cadena', isVideo: true }],
    })
  })

  it.each([
    ['Anillo', 'VariantesTalla', { Talla: 7.5 }, 'talla-7-5', 'Talla 7.5'],
    ['Topos', 'VariantesDiametro', { DiametroMm: 5 }, '5-mm', '5 mm'],
    ['Dije', 'VariantesAlto', { AltoMm: 12 }, '12-mm', '12 mm'],
    ['Set', 'Opciones', { Nombre: 'Dorado Ñ' }, 'dorado-n', 'Dorado Ñ'],
  ])('derives the variant id and name of %s', async (Tipo, list, row, id, name) => {
    const { variants } = await load({ Tipo, [list]: [row] })
    expect(variants?.[0]).toMatchObject({ id, name })
  })

  it.each([
    ['Oro 18K', 'gold', 'white', 18],
    ['Oro 14K', 'gold', 'white', 14],
    ['Oro 10K', 'gold', 'white', 10],
    ['Oro 24K', 'gold', 'white', 24],
    ['Oro laminado', 'gold-plated', 'white', undefined],
    ['Plata', 'silver', undefined, undefined],
    ['Platino', 'platinum', undefined, undefined],
    ['Acero', 'steel', undefined, undefined],
  ])('maps material %s', async (Material, material, color, karat) => {
    const product = await load({
      Material,
      ColorMetal: 'Blanco',
      PesoGramos: '2',
      VariantesLargo: [{ LargoCm: 45, ColorMetal: 'Rosa' }],
    })
    expect(product.metal).toEqual({ material, color, karat, weightGrams: 2 })
    expect(product.variants?.[0].color).toBe(color && 'rose')
    expect(withVariant(product, product.variants?.[0]).metal?.color).toBe(color && 'rose')
  })

  it('keeps the weight of a piece without material', async () => {
    const product = await load({ PesoGramos: 2 })
    expect(product.metal).toBeUndefined()
    expect(product.weightGrams).toBe(2)
  })

  it('maps the gemstone', async () => {
    const { gemstone } = await load({
      Piedra: { Piedra: 'Diamante de laboratorio', Corte: 'Oval', Quilates: '0.50', Cantidad: 2 },
    })
    expect(gemstone).toEqual({
      name: 'Diamante de laboratorio',
      type: 'lab-grown',
      cut: 'Oval',
      carat: 0.5,
      count: 2,
    })
  })

  it('uses the first image as cover and the second as hover', async () => {
    const { images } = await load({ Imagenes: [media(1), media(2, 'video/mp4'), media(3)] })
    expect(images.map((i) => i.src)).toEqual(['https://img/1', 'https://img/2', 'https://img/3'])
    expect(images[0]).toMatchObject({
      isVideo: false,
      hover: 'https://img/2',
      hoverIsVideo: true,
    })
    expect(images[1]).not.toHaveProperty('hover')
  })

  it('tolerates the bad data that already built', async () => {
    const product = await load({ Imagenes: null, Precio: '0' })
    expect(product.images).toEqual([{ src: '', alt: 'Cadena' }])
    expect(product.price).toBe(0)
    expect(console.warn).toHaveBeenCalledWith('[cms]', expect.stringContaining('"cadena"'))
  })

  it('fails naming the slug and the issues, with the dev-only fallback', async () => {
    const bad = { VariantesLargo: [{ LargoCm: 45 }, { LargoCm: 45 }] }
    vi.mocked(cms.productos.find).mockResolvedValue([entity(bad)] as never)

    vi.stubEnv('DEV', true)
    expect(await repository.getProducts()).toEqual([])
    expect(console.warn).toHaveBeenCalledWith(
      '[cms]',
      expect.stringMatching(/Invalid product "cadena": variants\.1\.id: /)
    )

    vi.stubEnv('DEV', false)
    await expect(repository.getProducts()).rejects.toThrow('Invalid product "cadena"')
  })

  it('returns the hardcoded categories', async () => {
    expect(await repository.getCategories()).toEqual(CATEGORIES)
  })

  it('filters a category by the labels of its types', async () => {
    vi.mocked(cms.productos.find).mockResolvedValue([])
    await repository.getProductsByCategory('aretes')
    expect(cms.productos.find).toHaveBeenCalledWith(
      expect.objectContaining({
        filters: expect.objectContaining({ Tipo: { $in: ['Topos', 'Candongas', 'Aretes'] } }),
      })
    )
  })

  it.each(['', 'nope'])('does not query the category "%s"', async (category) => {
    expect(await repository.getProductsByCategory(category)).toEqual([])
    expect(cms.productos.find).not.toHaveBeenCalled()
  })
})
