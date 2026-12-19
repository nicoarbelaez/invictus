'use client'

import { useWishlistStore } from '@/features/product/store'
import { ProductCard } from '@/features/product/components'
import type { Product } from '@/features/product/domain'

interface ProductGridProps {
  products: Product[]
  getLiked?: (productId: string) => boolean
  /** Cards without price or purchase button (home). */
  showcase?: boolean
}

/** 2 / 3 / 4 columns, gap 16 / 24 px (DESIGN.md §5). */
export function ProductGrid({ products, getLiked, showcase }: ProductGridProps) {
  const { toggle, isLiked } = useWishlistStore()
  const resolvedLiked = getLiked ?? isLiked

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          liked={resolvedLiked(product.id)}
          onLike={() => toggle(product.id)}
          showcase={showcase}
        />
      ))}
    </div>
  )
}
