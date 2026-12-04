import { cms } from '@/lib/cms/client'
import type {
  Producto,
  JoyeriaDimensiones,
  JoyeriaGema,
  JoyeriaMetal,
  JoyeriaVariante,
} from '@/lib/cms/strapi.generated'
import {
  PRODUCT_TYPE_IDS,
  ProductSchema,
  getProductType,
  type FieldKey,
  type MeasureKey,
  type Product,
  type ProductCategorySlug,
  type ProductCategoryInfo,
  type ProductGemstone,
  type ProductImage,
  type ProductMeasures,
  type ProductMetal,
  type ProductType,
  type ProductVariant,
} from '@/features/product/domain'
import type { ProductRepository } from '@/features/product/repository'

// ─── Populate config

const PRODUCT_POPULATE = {
  Portada: {
    populate: {
      MediaPrincipal: { fields: ['url', 'alternativeText', 'width', 'height', 'formats', 'mime'] },
      MediaHover: { fields: ['url', 'alternativeText', 'width', 'height', 'formats', 'mime'] },
    },
  },
  Galeria: {
    populate: {
      Imagen: { fields: ['url', 'alternativeText', 'width', 'height', 'formats', 'mime'] },
    },
  },
  Categorias: { fields: ['Label', 'Slug'] },
  Metales: true,
  Gemas: true,
  Dimensiones: true,
  Variantes: true,
} as const

const ONLY_PUBLISHED = { publishedAt: { $notNull: true } }

// ─── Helpers

/** Determines if a Strapi media MIME type is a video */
function isVideo(mime: string | null | undefined): boolean {
  return mime?.startsWith('video/') ?? false
}

/** Strapi sends decimals as strings; zero, null and empty all mean "not set". */
function positive(value: string | number | null | undefined): number | undefined {
  const n = Number(value)
  return n > 0 ? n : undefined
}

// ─── Mappers

const ORO_COLOR: Record<string, ProductMetal['color']> = {
  amarillo: 'yellow',
  blanco: 'white',
  rosa: 'rose',
  dos_oros_amarillo_blanco: 'yellow',
  tricolor: 'yellow',
}

const MATERIAL: Record<JoyeriaMetal['Material'], ProductMetal['material']> = {
  oro: 'gold',
  oro_laminado: 'gold-plated',
  plata: 'silver',
  platino: 'platinum',
  acero: 'steel',
}

const VALID_KARATS = new Set<number>([10, 14, 18, 24])

function mapMetal(metal: JoyeriaMetal): ProductMetal {
  const material = MATERIAL[metal.Material]
  const isGold = material === 'gold' || material === 'gold-plated'
  const karat = parseInt(metal.PurezaLey ?? '', 10)
  return {
    material,
    color: isGold ? (ORO_COLOR[metal.Color ?? ''] ?? 'yellow') : undefined,
    karat: isGold && VALID_KARATS.has(karat) ? (karat as ProductMetal['karat']) : undefined,
    weightGrams: positive(metal.PesoGramos),
  }
}

const GEMS: Record<JoyeriaGema['TipoGema'], Pick<ProductGemstone, 'name' | 'type'>> = {
  diamante_natural: { name: 'Diamante natural', type: 'natural' },
  diamante_laboratorio: { name: 'Diamante de laboratorio', type: 'lab-grown' },
  esmeralda: { name: 'Esmeralda' },
  zafiro: { name: 'Zafiro' },
  rubi: { name: 'Rubí' },
  circonia: { name: 'Circonia' },
  perla: { name: 'Perla' },
  moissanita: { name: 'Moissanita' },
}

function mapGemstone(gem: JoyeriaGema): ProductGemstone {
  return {
    ...GEMS[gem.TipoGema],
    cut: gem.Corte ?? undefined,
    color: gem.ColorGema || undefined,
    carat: positive(gem.QuilatesCt),
    count: positive(gem.Cantidad),
  }
}

// Same attribute names on joyeria.dimensiones and joyeria.variante.
const MEASURE_FIELDS = {
  ringSize: 'TallaAnillo',
  innerDiameterMm: 'DiametroInternoMm',
  lengthCm: 'LargoCm',
  diameterMm: 'DiametroMm',
  widthMm: 'AnchoMm',
  heightMm: 'AltoMm',
  thicknessMm: 'GrosorCalibreMm',
  bailMm: 'ArgollaMm',
} as const satisfies Record<MeasureKey, keyof JoyeriaDimensiones & keyof JoyeriaVariante>

/** Values the type does not declare are dropped: a stray CMS value must not break the build. */
function mapMeasures(
  source: JoyeriaDimensiones | JoyeriaVariante | null | undefined,
  fields: readonly FieldKey[]
): ProductMeasures | undefined {
  const measures: ProductMeasures = {}
  for (const key of Object.keys(MEASURE_FIELDS) as MeasureKey[]) {
    const value = positive(source?.[MEASURE_FIELDS[key]])
    if (value !== undefined && fields.includes(key)) measures[key] = value
  }
  return Object.keys(measures).length ? measures : undefined
}

function mapAttributes(
  dimensions: JoyeriaDimensiones | null | undefined,
  fields: readonly FieldKey[]
) {
  const only = <T>(key: FieldKey, value: T | null | undefined) =>
    fields.includes(key) && value !== null && value !== '' ? value : undefined
  return {
    weave: only('weave', dimensions?.TipoTejido),
    clasp: only('clasp', dimensions?.TipoBroche),
    closure: only('closure', dimensions?.TipoCierre),
    threadMaterial: only('threadMaterial', dimensions?.MaterialHilo),
    adjustable: only('adjustable', dimensions?.Ajustable),
  }
}

function mapVariants(
  variants: JoyeriaVariante[],
  basePrice: number,
  fields: readonly FieldKey[]
): ProductVariant[] {
  // Legacy rows default to Stock 0: if no variant has units, stock is untracked and the
  // product's own stock applies, instead of marking every variant sold out.
  const tracksStock = variants.some((v) => v.Stock > 0)
  return variants.map((v) => {
    const extra = Number(v.PrecioAdicional ?? 0)
    return {
      id: v.SkuVariante,
      name: v.NombreVariante,
      sku: v.SkuVariante,
      // Absent means inherited; the product page preselects the variant without own price.
      price: extra ? basePrice + extra : undefined,
      measures: mapMeasures(v, fields),
      weightGrams: positive(v.PesoGramos),
      color: v.Color ? ORO_COLOR[v.Color] : undefined,
      threadColor: fields.includes('threadColor') ? v.ColorHilo || undefined : undefined,
      stockQuantity: tracksStock ? (v.Stock ?? 0) : undefined,
      active: v.Disponible === false ? false : undefined,
    }
  })
}

// Bad values the storefront has always built with (no cover, no price...): warn, don't break.
const TOLERATED_ISSUES = /^(price|discount|commercial\.stockQuantity|images\.\d+\.src)$/

/** Returns the input, not Zod's copy, which would strip the images' video/hover extras. */
function validate(product: Product): Product {
  const issues = ProductSchema.safeParse(product).error?.issues
  if (!issues) return product
  const message =
    `Invalid product "${product.slug}": ` +
    issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')
  if (issues.some((i) => !TOLERATED_ISSUES.test(i.path.join('.')))) throw new Error(message)
  console.warn('[cms]', message)
  return product
}

// Shape of the populated Portada component from the API
interface PopulatedPortada {
  MediaPrincipal?: { url?: string; alternativeText?: string | null; mime?: string } | null
  MediaHover?: { url?: string; alternativeText?: string | null; mime?: string } | null
}

function toDomain(entity: Producto): Product {
  // Required fields default to '' on null — Strapi guarantees these exist for published entries
  const titulo = entity.Titulo ?? ''
  const slug = entity.Slug ?? ''
  const descripcion = entity.Descripcion ?? ''
  const precio = parseInt(entity.Precio ?? '0', 10)
  const descuento = entity.Descuento != null ? parseFloat(entity.Descuento) : undefined
  const stock = entity.Stock ?? 0

  const images: ProductImage[] = []

  // Portada is now joyeria.portada-producto — a component with MediaPrincipal + optional MediaHover
  // Both slots accept images and videos (mime check to tell them apart in the storefront)
  const portada = entity.Portada as unknown as PopulatedPortada | null

  if (portada?.MediaPrincipal?.url) {
    images.push({
      src: portada.MediaPrincipal.url,
      alt: portada.MediaPrincipal.alternativeText ?? titulo,
      isVideo: isVideo(portada.MediaPrincipal.mime),
      hover: portada.MediaHover?.url ?? undefined,
      hoverIsVideo: portada.MediaHover ? isVideo(portada.MediaHover.mime) : undefined,
    } as ProductImage & { isVideo?: boolean; hover?: string; hoverIsVideo?: boolean })
  }

  if (Array.isArray(entity.Galeria)) {
    for (const item of entity.Galeria) {
      if (item.Imagen?.url && item.Imagen.url !== portada?.MediaPrincipal?.url) {
        images.push({
          src: item.Imagen.url,
          alt: item.Imagen.alternativeText ?? titulo,
          isVideo: isVideo((item.Imagen as { mime?: string }).mime),
        } as ProductImage & { isVideo?: boolean })
      }
    }
  }

  const primaryMetal =
    Array.isArray(entity.Metales) && entity.Metales.length > 0 ? entity.Metales[0] : undefined

  const categorias = Array.isArray(entity.Categorias) ? entity.Categorias : []

  const type: ProductType = PRODUCT_TYPE_IDS.find((id) => id === entity.TipoJoya) ?? 'otro'
  const { fields } = getProductType(type)

  return validate({
    id: entity.documentId,
    slug,
    title: titulo,
    description: descripcion,
    shortDescription: entity.DescripcionCorta ?? undefined,
    price: precio,
    discount: descuento,
    images: images.length > 0 ? images : [{ src: '', alt: titulo }],
    metal: primaryMetal ? mapMetal(primaryMetal) : undefined,
    gemstone: entity.Gemas?.[0] ? mapGemstone(entity.Gemas[0]) : undefined,
    type,
    measures: mapMeasures(entity.Dimensiones, fields),
    ...mapAttributes(entity.Dimensiones, fields),
    variants: entity.Variantes?.length ? mapVariants(entity.Variantes, precio, fields) : undefined,
    category: (categorias[0]?.Slug as ProductCategorySlug) ?? undefined,
    categoryLabel: categorias[0]?.Label ?? undefined,
    tags: undefined,
    commercial: {
      sku: entity.ReferenciaSKU || undefined,
      stockQuantity: stock,
      inStock: stock > 0,
      soldOut: stock === 0,
    },
  })
}

// ─── Repository

/** In local dev without CMS_TOKEN, fail soft so the UI still boots. */
async function safeCms<T>(run: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await run()
  } catch (err) {
    if (import.meta.env.DEV) {
      console.warn('[cms]', err instanceof Error ? err.message : err)
      return fallback
    }
    throw err
  }
}

export class CmsProductRepository implements ProductRepository {
  async getProducts(): Promise<Product[]> {
    return safeCms(async () => {
      const items = await cms.productos.find({
        populate: PRODUCT_POPULATE,
        filters: ONLY_PUBLISHED,
        sort: 'Titulo:asc',
        pagination: { pageSize: 100 },
      })
      return items.map(toDomain)
    }, [])
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    return safeCms(async () => {
      const items = await cms.productos.find({
        populate: PRODUCT_POPULATE,
        filters: { Slug: { $eq: slug }, ...ONLY_PUBLISHED },
        pagination: { pageSize: 1 },
      })
      const entity = items[0]
      return entity ? toDomain(entity) : null
    }, null)
  }

  async getProductsByCategory(category: ProductCategorySlug): Promise<Product[]> {
    return safeCms(async () => {
      const items = await cms.productos.find({
        populate: PRODUCT_POPULATE,
        filters: { Categorias: { Slug: { $eq: category } }, ...ONLY_PUBLISHED },
        sort: 'Titulo:asc',
        pagination: { pageSize: 100 },
      })
      return items.map(toDomain)
    }, [])
  }

  async getCategories(): Promise<ProductCategoryInfo[]> {
    return safeCms(async () => {
      const items = await cms.categorias.find({ fields: ['Slug', 'Label', 'Principal'] })
      return items.map((c) => ({
        slug: c.Slug ?? '',
        label: c.Label ?? '',
        isMain: c.Principal !== false,
      }))
    }, [])
  }

  async getProductsByIds(ids: string[]): Promise<Product[]> {
    if (ids.length === 0) return []
    return safeCms(async () => {
      const items = await cms.productos.find({
        populate: PRODUCT_POPULATE,
        filters: { documentId: { $in: ids }, ...ONLY_PUBLISHED },
        pagination: { pageSize: ids.length },
      })
      return items.map(toDomain)
    }, [])
  }

  async searchProducts(query: string): Promise<Product[]> {
    return safeCms(async () => {
      const items = await cms.productos.find({
        populate: PRODUCT_POPULATE,
        filters: {
          $or: [
            { Titulo: { $containsi: query } },
            { Descripcion: { $containsi: query } },
            { DescripcionCorta: { $containsi: query } },
          ],
          ...ONLY_PUBLISHED,
        },
        pagination: { pageSize: 100 },
      })
      return items.map(toDomain)
    }, [])
  }
}
