import {
  ATTRIBUTE_KEYS,
  FIELDS,
  computeFinalPrice,
  getProductType,
  type FieldKey,
  type Product,
  type ProductVariant,
} from '@/features/product/domain'

export const GOLD_COLOR_LABEL: Record<'yellow' | 'white' | 'rose', string> = {
  yellow: 'amarillo',
  white: 'blanco',
  rose: 'rosa',
}

const MATERIAL_LABEL: Record<NonNullable<Product['metal']>['material'], string> = {
  gold: 'Oro',
  'gold-plated': 'Oro laminado',
  silver: 'Plata',
  platinum: 'Platino',
  steel: 'Acero',
}

/** "Oro amarillo 18K", "Plata" */
export function formatGold(product: Pick<Product, 'metal'>): string | null {
  if (!product.metal) return null
  const { material, color, karat } = product.metal
  return [MATERIAL_LABEL[material], color && GOLD_COLOR_LABEL[color], karat && `${karat}K`]
    .filter(Boolean)
    .join(' ')
}

const formatGrams = (grams: number) => `${grams.toLocaleString('es-CO')} g`

const weightOf = (product: Pick<Product, 'metal' | 'weightGrams'>) =>
  product.weightGrams ?? product.metal?.weightGrams

/** ["3,2 g", "Oro amarillo 18K"]: shown with `MetaLine`. */
export function productMetaParts(product: Pick<Product, 'metal' | 'weightGrams'>): string[] {
  const grams = weightOf(product)
  return [grams ? formatGrams(grams) : null, formatGold(product)].filter((p): p is string => !!p)
}

/** "3,2 g - Oro amarillo 18K": plain text for messages (WhatsApp). */
export function formatProductMeta(product: Pick<Product, 'metal' | 'weightGrams'>): string {
  return productMetaParts(product).join(' - ')
}

/** Spec table rows for a product (pass the result of `withVariant` for the selected one). */
export function specRows(product: Product): [label: string, value: string][] {
  const values: Partial<Record<FieldKey, string | number | boolean>> = {
    ...product.measures,
  }
  for (const key of ATTRIBUTE_KEYS) values[key] = product[key]
  const grams = weightOf(product)

  const rows: [string, string | null | undefined][] = [
    ['Material', formatGold(product)],
    ['Peso', grams ? formatGrams(grams) : null],
    ...getProductType(product.type).fields.map((key): [string, string | null] => {
      const value = values[key]
      return [FIELDS[key].label, value === undefined ? null : FIELDS[key].format(value)]
    }),
    ['Piedra', product.gemstone?.name],
    ['Referencia', product.commercial?.sku],
  ]
  return rows.filter((row): row is [string, string] => Boolean(row[1]))
}

/** Heading of the variant selector. */
export function variantLabel(product: Pick<Product, 'type'>): string {
  const { selector } = getProductType(product.type)
  return selector ? FIELDS[selector].label : 'Opción'
}

/** At most one badge per card (DESIGN.md §5): sold out wins over new. */
export function productBadge(product: Product): 'Agotado' | 'Nuevo' | null {
  if (product.commercial?.soldOut) return 'Agotado'
  if (product.trust?.newArrival) return 'Nuevo'
  return null
}

/**
 * The product as it goes into the cart for the selected variant: same shape the
 * rest of the store adds, with its own id so two lengths of one chain stay apart.
 */
export function withVariant(product: Product, variant?: ProductVariant): Product {
  if (!variant) return product
  return {
    ...product,
    id: `${product.id}:${variant.id}`,
    title: `${product.title}, ${variant.name}`,
    price: variant.price ?? product.price,
    discount: variant.discount ?? product.discount,
    images: variant.images?.length ? variant.images : product.images,
    measures: { ...product.measures, ...variant.measures },
    threadColor: variant.threadColor ?? product.threadColor,
    weightGrams: variant.weightGrams ?? product.weightGrams,
    metal: product.metal && {
      ...product.metal,
      color: variant.color ?? product.metal.color,
    },
    commercial: {
      ...product.commercial,
      sku: variant.sku ?? product.commercial?.sku,
      ...(variant.stockQuantity !== undefined && {
        stockQuantity: variant.stockQuantity,
        inStock: variant.stockQuantity > 0,
        soldOut: variant.stockQuantity === 0,
      }),
    },
  }
}

export function whatsAppProductMessage(product: Product, url: string): string {
  return `Hola, quiero más información sobre ${product.title} (${formatProductMeta(product)}). ${url}`
}

/** Final price plus, when discounted, the struck original and one neutral badge ("-15 %"). */
export function priceDisplay(product: Pick<Product, 'price' | 'discount'>) {
  const final = computeFinalPrice(product)
  if (!product.discount) return { final, original: null, badge: null }
  const percent = (product.discount * 100).toLocaleString('es-CO', { maximumFractionDigits: 1 })
  return { final, original: product.price, badge: `-${percent} %` }
}
