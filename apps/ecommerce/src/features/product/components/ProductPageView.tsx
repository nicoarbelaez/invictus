'use client'

import type { Product } from '@/features/product/domain'
import { useProductActions, useShare } from '@/features/product/hooks'
import { ProductCardProvider } from '@/features/product/context'
import { ProductGallery, ProductQuickViewInfo } from '@/features/product/components'

interface ProductPageViewProps {
  product: Product
}

export function ProductPageView({ product }: ProductPageViewProps) {
  const { handleShare, shareFeedback } = useShare({
    title: product.title,
    description: product.shortDescription ?? product.description,
    shareUrl: `/products/${product.slug}`,
  })
  const { onAddToCart, onBuyNow } = useProductActions(product)

  return (
    <ProductCardProvider
      value={{
        product,
        sections: [],
        liked: false,
        handleShare,
        shareFeedback,
        onAddToCart,
        onBuyNow,
      }}
    >
      <div className="grid gap-8 md:grid-cols-12 md:gap-10 lg:gap-16">
        <ProductGallery className="md:col-span-7" />
        <div className="md:sticky md:top-24 md:col-span-5 md:self-start">
          <ProductQuickViewInfo mode="page" />
        </div>
      </div>
    </ProductCardProvider>
  )
}
