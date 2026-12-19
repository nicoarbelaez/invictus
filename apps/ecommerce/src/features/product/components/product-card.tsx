'use client'

import { MetaLine } from '@/components/share/meta-line'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

import {
  ProductBadge,
  ProductCardImage,
  ProductCardPrice,
  ProductLikeButton,
} from '@/features/product/components'
import { productBadge, productMetaParts } from './product-meta'
import { ProductCardProps } from '@/features/product/domain'
import { useShare, useProductActions } from '@/features/product/hooks'
import { ProductCardProvider } from '@/features/product/context'

/** Image and name link to the product page; the button sits below the price (DESIGN.md §5). */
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
  showcase = false,
}: ProductCardProps & {
  /** Home: image, name and attributes only; price and purchase live on the product page. */
  showcase?: boolean
}) {
  const href = `/products/${product.slug}`
  const { handleShare, shareFeedback } = useShare({
    title: product.title,
    description: product.shortDescription ?? product.description,
    shareUrl: shareUrl ?? href,
    onShare,
  })
  const actions = useProductActions(product)
  const badge = productBadge(product)
  const addToCart = onAddToCart ?? actions.onAddToCart
  const hasOptions = !!product.variants?.some((v) => v.active !== false)
  const soldOut = !!product.commercial?.soldOut

  return (
    <ProductCardProvider
      value={{
        product,
        sections,
        liked,
        onAddToCart: addToCart,
        onBuyNow: onBuyNow ?? actions.onBuyNow,
        handleLike: onLike,
        handleShare,
        shareFeedback,
      }}
    >
      <article
        data-snow-surface
        className={cn('group/card relative flex h-full w-full flex-col', className)}
      >
        <a href={href} className="focus-ring flex flex-1 flex-col">
          <ProductCardImage />
          <div className="flex-1 space-y-1 pt-3">
            <h3
              className={cn(
                'text-sm leading-snug font-medium md:text-[15px]',
                // Showcase rows have no price below: one line keeps the attributes close.
                showcase ? 'truncate' : 'line-clamp-2 min-h-[2.75em]'
              )}
            >
              {product.title}
            </h3>
            <MetaLine
              parts={productMetaParts(product)}
              className="text-muted-foreground text-[13px]"
            />
            {!showcase && <ProductCardPrice className="pt-1" />}
          </div>
        </a>

        {!showcase && (
          <div className="mt-auto pt-3">
            {hasOptions && !soldOut ? (
              <Button asChild variant="outline" size="sm" className="w-full">
                <a href={href}>Elegir opciones</a>
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={soldOut}
                onClick={() => addToCart(1)}
              >
                {soldOut ? 'Agotado' : 'Añadir a la bolsa'}
              </Button>
            )}
          </div>
        )}

        {/* Overlay controls sit on the image box, outside the link so no button is nested in it. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 aspect-4/5">
          {badge && <ProductBadge position="top-left">{badge}</ProductBadge>}
          <ProductLikeButton className="pointer-events-auto absolute top-2 right-2 z-20" />
        </div>
      </article>
    </ProductCardProvider>
  )
}
