import type { Product, ProductVariant } from '@/features/product/domain'

export const GOLD_COLOR_LABEL: Record<'yellow' | 'white' | 'rose', string> = {
  yellow: 'amarillo',
  white: 'blanco',
  rose: 'rosa',
}

/** "Oro amarillo 18K" */
export function formatGold(product: Pick<Product, 'metal'>): string | null {
  if (!product.metal) return null
  return `Oro ${GOLD_COLOR_LABEL[product.metal.color]} ${product.metal.karat}K`
}

/** "3,2 g · Oro amarillo 18K" */
export function formatProductMeta(product: Pick<Product, 'metal'>): string {
  const grams = product.metal?.weightGrams
  return [grams ? `${grams.toLocaleString('es-CO')} g` : null, formatGold(product)]
    .filter(Boolean)
    .join(' · ')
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
    title: `${product.title} · ${variant.name}`,
    price: variant.price ?? product.price,
    discount: variant.discount ?? product.discount,
  }
}

export function whatsAppProductMessage(product: Product, url: string): string {
  return `Hola, quiero más información sobre ${product.title} (${formatProductMeta(product)}). ${url}`
}
