'use client'

import { createContext, ReactNode, useContext, useState } from 'react'
import { Product, ProductVariant, AccordionSection } from '@/features/product/domain'
import { withVariant } from '@/features/product/components/product-meta'

type ProductCardContextValue = {
  product: Product
  sections: AccordionSection[]
  liked: boolean
  onAddToCart?: (quantity: number) => void
  onBuyNow?: (quantity: number) => void
  handleLike?: () => void
  handleShare: () => void
  shareFeedback: boolean
}

type VariantSelection = {
  /** Active variants only. */
  variants: ProductVariant[]
  variantId?: string
  setVariantId: (id: string) => void
  /** `product` with the picked variant applied. */
  selected: Product
}

const ProductCardContext = createContext<(ProductCardContextValue & VariantSelection) | null>(null)

export function ProductCardProvider({
  value,
  children,
}: {
  value: ProductCardContextValue
  children: ReactNode
}) {
  const { product } = value
  const variants = product.variants?.filter((v) => v.active !== false) ?? []
  // Preselect the base variant (no price override) so the shown price matches the listing.
  const [variantId, setVariantId] = useState(
    () => (variants.find((v) => !v.price) ?? variants[0])?.id
  )
  const selected = withVariant(
    product,
    variants.find((v) => v.id === variantId)
  )

  return (
    <ProductCardContext.Provider value={{ ...value, variants, variantId, setVariantId, selected }}>
      {children}
    </ProductCardContext.Provider>
  )
}

export function useProductCard() {
  const context = useContext(ProductCardContext)
  if (!context) {
    throw new Error('useProductCard must be used inside ProductCardProvider')
  }
  return context
}
