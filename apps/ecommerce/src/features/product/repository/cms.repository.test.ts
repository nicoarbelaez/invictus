import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cms } from '@/lib/cms/client'
import { CmsProductRepository } from './cms.repository'

vi.mock('@/lib/cms/client', () => ({
  cms: { productos: { find: vi.fn() }, categorias: { find: vi.fn() } },
}))

const repository = new CmsProductRepository()

const entity = (extra: Record<string, unknown> = {}) => ({
  documentId: 'doc-1',
  Titulo: 'Cadena',
  Slug: 'cadena',
  Descripcion: 'Cadena de oro',
  Precio: '1000000',
  Stock: 3,
  Portada: { MediaPrincipal: { url: 'https://img/1.jpg', mime: 'image/jpeg' } },
  ...extra,
})

async function load(extra?: Record<string, unknown>) {
  vi.mocked(cms.productos.find).mockResolvedValue([entity(extra)] as never)
  return (await repository.getProductBySlug('cadena'))!
}

const variant = (extra: Record<string, unknown>) => ({
  NombreVariante: '45 cm',
  SkuVariante: 'C-45',
  PrecioAdicional: '0',
  Stock: 0,
  Disponible: true,
  ...extra,
})

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

describe('CmsProductRepository mapping', () => {
  it('maps type, SKU, declared measures and attributes, dropping stray and empty values', async () => {
    const product = await load({
      TipoJoya: 'cadena',
      ReferenciaSKU: 'C-1',
      Dimensiones: {
        LargoCm: '50.00',
        AnchoMm: 0,
        GrosorCalibreMm: null,
        TallaAnillo: '7',
        TipoBroche: 'reasa',
        TipoTejido: 'gucci',
        TipoCierre: 'presion',
        Ajustable: true,
      },
    })
    expect(product.type).toBe('cadena')
    expect(product.commercial?.sku).toBe('C-1')
    expect(product.measures).toEqual({ lengthCm: 50 })
    expect(product.clasp).toBe('reasa')
    expect(product.weave).toBe('gucci')
    expect(product.closure).toBeUndefined()
    expect(product.adjustable).toBeUndefined()
  })

  it('defaults a missing type to "otro"', async () => {
    expect((await load({ TipoJoya: null })).type).toBe('otro')
  })

  it('maps variants', async () => {
    const { variants } = await load({
      TipoJoya: 'manilla_tejida',
      Variantes: [
        variant({ LargoCm: '45', DiametroMm: '3', ColorHilo: 'rojo', Color: 'rosa' }),
        variant({
          SkuVariante: 'C-60',
          PrecioAdicional: '200000',
          PesoGramos: '4.5',
          Stock: 2,
          Disponible: false,
        }),
      ],
    })
    expect(variants?.[0]).toMatchObject({
      id: 'C-45',
      name: '45 cm',
      sku: 'C-45',
      measures: { lengthCm: 45 },
      threadColor: 'rojo',
      color: 'rose',
      stockQuantity: 0,
    })
    expect(variants?.[0].price).toBeUndefined()
    expect(variants?.[0].active).toBeUndefined()
    expect(variants?.[1]).toMatchObject({
      price: 1_200_000,
      weightGrams: 4.5,
      stockQuantity: 2,
      active: false,
    })
  })

  it('leaves variant stock untracked when every variant is at zero', async () => {
    const { variants } = await load({ Variantes: [variant({ ColorHilo: 'rojo' })] })
    expect(variants?.[0].stockQuantity).toBeUndefined()
    expect(variants?.[0].threadColor).toBeUndefined()
  })

  it.each([
    ['oro', 'gold', 'white', 14],
    ['oro_laminado', 'gold-plated', 'white', 14],
    ['plata', 'silver', undefined, undefined],
    ['platino', 'platinum', undefined, undefined],
    ['acero', 'steel', undefined, undefined],
  ])('maps metal %s', async (Material, material, color, karat) => {
    const { metal } = await load({
      Metales: [{ Material, Color: 'blanco', PurezaLey: '14k_585', PesoGramos: '2' }],
    })
    expect(metal).toEqual({ material, color, karat, weightGrams: 2 })
  })

  it('maps the first gemstone', async () => {
    const { gemstone } = await load({
      Gemas: [{ TipoGema: 'diamante_laboratorio', QuilatesCt: '0.50', Cantidad: 2 }, {}],
    })
    expect(gemstone).toMatchObject({
      name: 'Diamante de laboratorio',
      type: 'lab-grown',
      carat: 0.5,
      count: 2,
    })
  })

  it('keeps image extras and tolerates the bad data that already built', async () => {
    expect((await load()).images[0]).toMatchObject({ isVideo: false })
    const product = await load({ Portada: null, Precio: '0' })
    expect(product.images).toEqual([{ src: '', alt: 'Cadena' }])
    expect(product.price).toBe(0)
    expect(console.warn).toHaveBeenCalledWith('[cms]', expect.stringContaining('"cadena"'))
  })

  it('fails naming the slug and the issues, with the dev-only fallback', async () => {
    const bad = { Variantes: [variant({ PrecioAdicional: '-2000000' })] }
    vi.mocked(cms.productos.find).mockResolvedValue([entity(bad)] as never)

    vi.stubEnv('DEV', true)
    expect(await repository.getProducts()).toEqual([])
    expect(console.warn).toHaveBeenCalledWith(
      '[cms]',
      expect.stringMatching(/Invalid product "cadena": variants\.0\.price: /)
    )

    vi.stubEnv('DEV', false)
    await expect(repository.getProducts()).rejects.toThrow('Invalid product "cadena"')
  })

  it('maps Principal to isMain, main by default', async () => {
    vi.mocked(cms.categorias.find).mockResolvedValue([
      { Slug: 'broches', Label: 'Broches', Principal: false },
      { Slug: 'anillos', Label: 'Anillos', Principal: null },
    ] as never)
    expect((await repository.getCategories()).map((c) => c.isMain)).toEqual([false, true])
    expect(cms.categorias.find).toHaveBeenCalledWith({ fields: ['Slug', 'Label', 'Principal'] })
  })
})
