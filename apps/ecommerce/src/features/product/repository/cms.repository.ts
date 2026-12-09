import { cms } from '@/lib/cms/client'
import type {
  CatalogoPiedra,
  CatalogoVarianteAlto,
  CatalogoVarianteDiametro,
  CatalogoVarianteLargo,
  CatalogoVarianteManilla,
  CatalogoVarianteOpcion,
  CatalogoVarianteTalla,
  Producto,
  StrapiMedia,
} from '@/lib/cms/strapi.generated'
import {
  CATEGORIES,
  MEASURE_KEYS,
  PRODUCT_TYPES,
  PRODUCT_TYPE_IDS,
  ProductSchema,
  categoryOf,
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

// ─── Schema map (checked against the CMS JSON by cms-schema.drift.test.ts)

export const SPEC_FIELDS = {
  ringSize: 'TallaAnillo',
  innerDiameterMm: 'DiametroInternoMm',
  lengthCm: 'LargoCm',
  diameterMm: 'DiametroMm',
  widthMm: 'AnchoMm',
  heightMm: 'AltoMm',
  thicknessMm: 'GrosorMm',
  bailMm: 'ArgollaMm',
  weave: 'Tejido',
  clasp: 'Broche',
  closure: 'Cierre',
  threadMaterial: 'MaterialHilo',
  threadColor: 'ColorHilo',
  adjustable: 'Ajustable',
} as const satisfies Record<FieldKey, keyof Producto>

// Variant ids must match apps/cms/src/variant-ids.ts, which blocks the repeated ones.
type Measure = readonly [field: string, name: (n: number) => string]
const ringSize: Measure = ['Talla', (n) => `Talla ${n}`]
const centimeters: Measure = ['LargoCm', (n) => `${n} cm`]
const millimeters = (field: string): Measure => [field, (n) => `${n} mm`]

/** Per type: the only variant list it reads, and how an empty Nombre is derived. */
export const VARIANT_LISTS = {
  anillo: ['VariantesTalla', ringSize],
  cadena: ['VariantesLargo', centimeters],
  pulsera_manilla: ['VariantesLargo', centimeters],
  tobillera: ['VariantesLargo', centimeters],
  manilla_tejida: ['VariantesManilla', centimeters],
  topo: ['VariantesDiametro', millimeters('DiametroMm')],
  candonga: ['VariantesDiametro', millimeters('DiametroMm')],
  candonga_arete: ['VariantesDiametro', millimeters('DiametroMm')],
  dije: ['VariantesAlto', millimeters('AltoMm')],
  broche: ['VariantesAlto', millimeters('AltoMm')],
  set_juego: ['Opciones', undefined],
  reloj: ['Opciones', undefined],
  otro: ['Opciones', undefined],
} as const satisfies Record<ProductType, readonly [keyof Producto, Measure | undefined]>

// ─── Populate config

const MEDIA = { fields: ['url', 'alternativeText', 'width', 'height', 'formats', 'mime'] }

const PRODUCT_POPULATE = {
  Imagenes: MEDIA,
  Video: MEDIA,
  Piedra: true,
  ...Object.fromEntries(
    Object.values(VARIANT_LISTS).map(([list]) => [list, { populate: { Imagenes: MEDIA } }])
  ),
}

const ONLY_PUBLISHED = { publishedAt: { $notNull: true } }

// ─── Helpers

/** Determines if a Strapi media MIME type is a video */
function isVideo(mime: string | null | undefined): boolean {
  return mime?.startsWith('video/') ?? false
}

/** Strapi may send decimals as strings; zero, null and empty all mean "not set". */
function positive(value: unknown): number | undefined {
  const n = Number(value)
  return n > 0 ? n : undefined
}

/** Zero is a real stock; empty means not tracked. */
function stock(value: number | null | undefined): number | undefined {
  return value ?? undefined
}

const trimmed = (value: string | null | undefined) => value?.trim() ?? ''

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// ─── Mappers

const MATERIAL: Record<string, Pick<ProductMetal, 'material' | 'karat'>> = {
  'Oro 18K': { material: 'gold', karat: 18 },
  'Oro 14K': { material: 'gold', karat: 14 },
  'Oro 10K': { material: 'gold', karat: 10 },
  'Oro 24K': { material: 'gold', karat: 24 },
  'Oro laminado': { material: 'gold-plated' },
  Plata: { material: 'silver' },
  Platino: { material: 'platinum' },
  Acero: { material: 'steel' },
}

const METAL_COLOR: Record<string, ProductMetal['color']> = {
  Amarillo: 'yellow',
  Blanco: 'white',
  Rosa: 'rose',
}

const isGold = (metal: ProductMetal | undefined) =>
  metal?.material === 'gold' || metal?.material === 'gold-plated'

function mapMetal(entity: Producto): ProductMetal | undefined {
  const base = MATERIAL[entity.Material ?? '']
  if (!base) return
  return {
    ...base,
    color: isGold(base) ? (METAL_COLOR[entity.ColorMetal ?? ''] ?? 'yellow') : undefined,
    karat: base.karat,
    weightGrams: positive(entity.PesoGramos),
  }
}

const GEM_TYPE: Partial<Record<CatalogoPiedra['Piedra'], ProductGemstone['type']>> = {
  'Diamante natural': 'natural',
  'Diamante de laboratorio': 'lab-grown',
}

function mapGemstone(gem: CatalogoPiedra): ProductGemstone {
  return {
    name: gem.Piedra,
    type: GEM_TYPE[gem.Piedra],
    cut: gem.Corte ?? undefined,
    color: gem.Color || undefined,
    carat: positive(gem.Quilates),
    count: positive(gem.Cantidad),
  }
}

/** Values the type does not declare are dropped: a stray CMS value must not break the build. */
function mapMeasures(source: object, fields: readonly FieldKey[]): ProductMeasures | undefined {
  const values = source as Partial<Record<(typeof SPEC_FIELDS)[MeasureKey], unknown>>
  const measures: ProductMeasures = {}
  for (const key of MEASURE_KEYS) {
    const value = positive(values[SPEC_FIELDS[key]])
    if (value !== undefined && fields.includes(key)) measures[key] = value
  }
  return Object.keys(measures).length ? measures : undefined
}

function mapAttributes(entity: Producto, fields: readonly FieldKey[]) {
  const only = <T>(key: FieldKey, value: T | null | undefined) =>
    fields.includes(key) && value !== null && value !== '' ? value : undefined
  return {
    weave: only('weave', entity.Tejido),
    clasp: only('clasp', entity.Broche),
    closure: only('closure', entity.Cierre),
    threadMaterial: only('threadMaterial', entity.MaterialHilo),
    threadColor: only('threadColor', entity.ColorHilo),
    adjustable: only('adjustable', entity.Ajustable),
  }
}

// The video and hover extras are read by the storefront but are not part of the domain type.
function mapImages(media: StrapiMedia[] | null | undefined, title: string): ProductImage[] {
  return (media ?? [])
    .filter((m) => m.url)
    .map((m) => ({ src: m.url, alt: m.alternativeText ?? title, isVideo: isVideo(m.mime) }))
}

function productImages(media: StrapiMedia[] | null | undefined, title: string): ProductImage[] {
  const [cover, ...rest] = mapImages(media, title)
  if (!cover) return [{ src: '', alt: title }]
  const hover = rest[0] as (ProductImage & { isVideo?: boolean }) | undefined
  return [{ ...cover, ...(hover && { hover: hover.src, hoverIsVideo: hover.isVideo }) }, ...rest]
}

type VariantRow = Partial<
  CatalogoVarianteTalla &
    CatalogoVarianteLargo &
    CatalogoVarianteManilla &
    CatalogoVarianteDiametro &
    CatalogoVarianteAlto &
    Omit<CatalogoVarianteOpcion, 'Nombre'>
>

function mapVariants(
  entity: Producto,
  type: ProductType,
  title: string,
  metal: ProductMetal | undefined
): ProductVariant[] | undefined {
  const [list, measure] = VARIANT_LISTS[type]
  const rows = entity[list] as VariantRow[] | null | undefined
  if (!rows?.length) return
  const { fields } = getProductType(type)
  return rows.map((row, i) => {
    const value = measure ? Number(row[measure[0] as keyof VariantRow]) : 0
    const derived = trimmed(row.Nombre) || (measure && value > 0 ? measure[1](value) : '')
    const sku = trimmed(row.Referencia)
    // The numbered fallback only covers rows without data, which the CMS cannot compare either.
    const id = sku || slugify(derived) || `variante-${i + 1}`
    const images = mapImages(row.Imagenes, title)
    return {
      id,
      name: derived || sku || `Opción ${i + 1}`,
      sku: sku || undefined,
      // Replaces the product price (the product discount still applies); empty inherits.
      price: row.Precio ? Number(row.Precio) : undefined,
      images: images.length ? images : undefined,
      measures: mapMeasures(row, fields),
      weightGrams: positive(row.PesoGramos),
      color: isGold(metal) ? METAL_COLOR[row.ColorMetal ?? ''] : undefined,
      threadColor: fields.includes('threadColor') ? row.ColorHilo || undefined : undefined,
      stockQuantity: stock(row.Stock),
      active: row.Activa === false ? false : undefined,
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

function toDomain(entity: Producto): Product {
  // Required fields default to '' on null — Strapi guarantees these exist for published entries
  const title = entity.Nombre ?? ''
  const type: ProductType =
    PRODUCT_TYPE_IDS.find((id) => PRODUCT_TYPES[id].label === entity.Tipo) ?? 'otro'
  const { fields } = getProductType(type)
  const category = categoryOf(type)
  const metal = mapMetal(entity)
  const discount = positive(entity.Descuento)
  const quantity = stock(entity.Stock)

  return validate({
    id: entity.documentId,
    slug: entity.Slug ?? '',
    title,
    description: entity.Descripcion ?? '',
    shortDescription: entity.DescripcionCorta ?? undefined,
    price: parseInt(entity.Precio ?? '0', 10),
    discount: discount && discount / 100,
    images: productImages(entity.Imagenes, title),
    video: entity.Video?.url ? { src: entity.Video.url, mime: entity.Video.mime } : undefined,
    metal,
    weightGrams: metal ? undefined : positive(entity.PesoGramos),
    gemstone: entity.Piedra ? mapGemstone(entity.Piedra) : undefined,
    type,
    measures: mapMeasures(entity, fields),
    ...mapAttributes(entity, fields),
    variants: mapVariants(entity, type, title, metal),
    category: category.slug,
    categoryLabel: category.label,
    tags: undefined,
    commercial: {
      sku: entity.Referencia || undefined,
      ...(quantity !== undefined && {
        stockQuantity: quantity,
        inStock: quantity > 0,
        soldOut: quantity === 0,
      }),
    },
    trust: {
      certificate: entity.Certificado || undefined,
      warrantyMonths: positive(entity.GarantiaMeses),
      featured: entity.Destacado ?? undefined,
      newArrival: entity.Nuevo ?? undefined,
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
        sort: 'Nombre:asc',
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
    const types = PRODUCT_TYPE_IDS.filter((id) => PRODUCT_TYPES[id].category === category)
    if (!types.length) return []
    return safeCms(async () => {
      const items = await cms.productos.find({
        populate: PRODUCT_POPULATE,
        filters: { Tipo: { $in: types.map((id) => PRODUCT_TYPES[id].label) }, ...ONLY_PUBLISHED },
        sort: 'Nombre:asc',
        pagination: { pageSize: 100 },
      })
      return items.map(toDomain)
    }, [])
  }

  async getCategories(): Promise<ProductCategoryInfo[]> {
    return [...CATEGORIES]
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
            { Nombre: { $containsi: query } },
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
