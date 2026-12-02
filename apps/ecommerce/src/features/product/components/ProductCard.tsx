'use client'

import { cn } from '@/lib/utils'

import {
  ProductBadge,
  ProductCardImage,
  ProductCardPrice,
  ProductLikeButton,
  ProductQuickViewDialog,
} from '@/features/product/components'
import { formatProductMeta, productBadge } from './product-meta'
import { ProductCardProps } from '@/features/product/domain'
import { useShare, useProductActions } from '@/features/product/hooks'
import { ProductCardProvider } from '@/features/product/context'

/** Whole card is the link (DESIGN.md §5); the heart is the only icon. */
export function ProductCard({
  product,
  liked = false,
  shareUrl,
  sections = [],
  className,
  onLike,
  onShare,
  onAddToCart,
  onBuyNow,
}: ProductCardProps) {
  const href = `/products/${product.slug}`
  const { handleShare, shareFeedback } = useShare({
    title: product.title,
    description: product.shortDescription ?? product.description,
    shareUrl: shareUrl ?? href,
    onShare,
  })
  const actions = useProductActions(product)
  const badge = productBadge(product)

  return (
    <ProductCardProvider
      value={{
        product,
        sections,
        liked,
        onAddToCart: onAddToCart ?? actions.onAddToCart,
        onBuyNow: onBuyNow ?? actions.onBuyNow,
        handleLike: onLike,
        handleShare,
        shareFeedback,
      }}
    >
      <article className={cn('group/card relative w-full', className)}>
        <a
          href={href}
          className="focus-visible:ring-ring/50 block outline-none focus-visible:ring-3"
        >
          <ProductCardImage />
          <div className="space-y-1 pt-3">
            <h3 className="line-clamp-2 text-sm leading-snug font-medium md:text-[15px]">
              {product.title}
            </h3>
            <p className="text-muted-foreground text-[13px]">{formatProductMeta(product)}</p>
            <ProductCardPrice className="pt-1" />
          </div>
        </a>

        {/* Overlay controls sit on the image box, outside the link so no button is nested in it. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 aspect-4/5">
          {badge && <ProductBadge position="top-left">{badge}</ProductBadge>}
          <ProductLikeButton className="pointer-events-auto absolute top-2 right-2 z-20" />
          <ProductQuickViewDialog />
        </div>
      </article>
    </ProductCardProvider>
  )
}
