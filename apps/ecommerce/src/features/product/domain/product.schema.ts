import { z } from 'zod'
import { ReactNode } from 'react'
import {
  ATTRIBUTE_KEYS,
  MEASURE_KEYS,
  PRODUCT_TYPE_IDS,
  getProductType,
  type FieldKey,
  type MeasureKey,
} from './product-types'

export type ProductCategorySlug = string

export const ProductCategorySchema = z.string()

export interface ProductCategoryInfo {
  slug: ProductCategorySlug
  label: string
  /** `false` hides it from the menu and home mosaic. Absent means main. */
  isMain?: boolean
  /** Static repo image (public/); used by the home mosaic and as the category share image. */
  image?: string
}

export function computeFinalPrice(product: Pick<Product, 'price' | 'discount'>): number {
  return product.discount ? Math.round(product.price * (1 - product.discount)) : product.price
}

const discountSchema = z
  .number()
  .min(0)
  .max(1)
  .refine(
    (v) => {
      const decimals = v.toString().split('.')[1]
      return !decimals || decimals.length <= 3
    },
    { message: 'El descuento admite hasta 3 decimales (ej: 0.25, 0.125, 0.333)' }
  )

export const ProductImageSchema = z.object({
  src: z.string().min(1),
  alt: z.string(),
})

export const ProductVideoSchema = z.object({
  src: z.string().min(1),
  mime: z.string().optional(),
})

export const ProductMetalSchema = z.object({
  material: z.enum(['gold', 'gold-plated', 'silver', 'platinum', 'steel']),
  color: z.enum(['yellow', 'white', 'rose']).optional(),
  karat: z.union([z.literal(10), z.literal(14), z.literal(18), z.literal(24)]).optional(),
  weightGrams: z.number().positive().optional(),
})

export const ProductGemstoneSchema = z.object({
  name: z.string(),
  type: z.enum(['natural', 'synthetic', 'lab-grown']).optional(),
  cut: z.string().optional(),
  color: z.string().optional(),
  carat: z.number().positive().optional(),
  count: z.number().int().positive().optional(),
})

// Physical measures; which ones apply to a product is declared in product-types.ts.
const measure = z.number().positive().optional()
export const ProductMeasuresSchema = z.strictObject(
  Object.fromEntries(MEASURE_KEYS.map((k) => [k, measure])) as Record<MeasureKey, typeof measure>
)

export const ProductCommercialDataSchema = z.object({
  sku: z.string().optional(),
  badgeText: z.string().optional(),
  stockText: z.string().optional(),
  deliveryText: z.string().optional(),
  upgradeText: z.string().optional(),
  inStock: z.boolean().optional(),
  soldOut: z.boolean().optional(),
  stockQuantity: z.number().int().nonnegative().optional(),
  madeToOrder: z.boolean().optional(),
  leadTimeDays: z.number().int().positive().optional(),
})

export const ProductTrustDataSchema = z.object({
  certificate: z.string().optional(),
  warrantyMonths: z.number().int().positive().optional(),
  returnDays: z.number().int().positive().optional(),
  featured: z.boolean().optional(),
  bestSeller: z.boolean().optional(),
  newArrival: z.boolean().optional(),
})

export const ProductVariantSchema = z.object({
  id: z.string(),
  name: z.string(),
  sku: z.string().optional(),
  price: z.number().int().positive().optional(),
  discount: discountSchema.optional(),
  images: z.array(ProductImageSchema).optional(),
  active: z.boolean().optional(),
  // Each value below overrides the product's; absent means inherited.
  measures: ProductMeasuresSchema.optional(),
  weightGrams: z.number().positive().optional(),
  color: z.enum(['yellow', 'white', 'rose']).optional(),
  threadColor: z.string().optional(),
  stockQuantity: z.number().int().nonnegative().optional(),
})

const ProductObjectSchema = z.object({
  id: z.string(),
  slug: z.string(),

  title: z.string(),
  description: z.string(),
  shortDescription: z.string().optional(),

  images: z.array(ProductImageSchema).min(1),
  // Optional clip shown after the photos in the gallery.
  video: ProductVideoSchema.optional(),

  // Price = precio original (antes del descuento).
  // Precio final = Math.round(price * (1 - discount)).
  price: z.number().int().positive(),
  discount: discountSchema.optional(),

  metal: ProductMetalSchema.optional(),
  gemstone: ProductGemstoneSchema.optional(),
  type: z.enum(PRODUCT_TYPE_IDS).optional(),
  measures: ProductMeasuresSchema.optional(),
  weave: z.string().optional(),
  clasp: z.string().optional(),
  closure: z.string().optional(),
  threadMaterial: z.string().optional(),
  threadColor: z.string().optional(),
  // Overrides metal.weightGrams; the only weight for pieces without metal.
  weightGrams: z.number().positive().optional(),
  adjustable: z.boolean().optional(),
  commercial: ProductCommercialDataSchema.optional(),
  trust: ProductTrustDataSchema.optional(),
  variants: z.array(ProductVariantSchema).optional(),

  category: ProductCategorySchema.optional(),
  categoryLabel: z.string().optional(),
  collection: z.string().optional(),
  tags: z.array(z.string()).optional(),
})

export const ProductSchema = ProductObjectSchema.superRefine((product, ctx) => {
  const allowed = new Set<FieldKey>(getProductType(product.type).fields)
  const check = (key: FieldKey, value: unknown, path: (string | number)[]) => {
    if (value === undefined || allowed.has(key)) return
    ctx.addIssue({
      code: 'custom',
      path,
      message: `"${key}" does not apply to type "${product.type ?? 'otro'}"`,
    })
  }
  const ids = new Set<string>()
  product.variants?.forEach((v, i) => {
    if (ids.has(v.id))
      ctx.addIssue({
        code: 'custom',
        path: ['variants', i, 'id'],
        message: `Repeated variant id (SKU) "${v.id}"`,
      })
    ids.add(v.id)
  })
  for (const key of ATTRIBUTE_KEYS) check(key, product[key], [key])
  for (const key of MEASURE_KEYS) {
    check(key, product.measures?.[key], ['measures', key])
    product.variants?.forEach((v, i) =>
      check(key, v.measures?.[key], ['variants', i, 'measures', key])
    )
  }
})

export type ProductVideo = z.infer<typeof ProductVideoSchema>
export type ProductImage = z.infer<typeof ProductImageSchema>
export type ProductMetal = z.infer<typeof ProductMetalSchema>
export type ProductGemstone = z.infer<typeof ProductGemstoneSchema>
export type ProductCommercialData = z.infer<typeof ProductCommercialDataSchema>
export type ProductTrustData = z.infer<typeof ProductTrustDataSchema>
export type ProductMeasures = z.infer<typeof ProductMeasuresSchema>
export type ProductVariant = z.infer<typeof ProductVariantSchema>
export type Product = z.infer<typeof ProductSchema>

export type AccordionSection = {
  value: string
  label: string
  content: ReactNode
}

export interface ProductCardState {
  liked?: boolean
}

export interface ProductCardCallbacks {
  onLike?: () => void
  onShare?: () => void
  onAddToCart?: (quantity: number) => void
  onBuyNow?: (quantity: number) => void
}

export interface ProductCardStyleProps {
  className?: string
  footerClassName?: string
}

export interface ProductCardProps
  extends ProductCardState, ProductCardCallbacks, ProductCardStyleProps {
  product: Product
  shareUrl?: string
  sections?: AccordionSection[]
}
