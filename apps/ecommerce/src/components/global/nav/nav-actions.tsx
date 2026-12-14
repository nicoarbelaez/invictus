'use client'

import { Heart, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CountBadge } from '@/components/share'
import { WISHLIST_HREF, iconButtonClass } from '@/components/global/nav'
import { useWishlistStore } from '@/features/product/store'
import { useCartStore, useCartUIStore } from '@/features/cart/store'

interface NavActionsProps {
  className?: string
  cartOnly?: boolean
}

export function NavActions({ className, cartOnly = false }: NavActionsProps) {
  const wishlistCount = useWishlistStore((state) => state.ids.length)

  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  )

  const openSheet = useCartUIStore((state) => state.openSheet)

  return (
    <div className={cn('flex items-center gap-1', className)}>
      {!cartOnly && (
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className={iconButtonClass}
            aria-label={`Favoritos${wishlistCount > 0 ? ` (${wishlistCount})` : ''}`}
            asChild
          >
            <a href={WISHLIST_HREF}>
              <Heart className="size-5" strokeWidth={1.5} />
            </a>
          </Button>

          <CountBadge count={wishlistCount} floating className="top-0.5 right-0.5" />
        </div>
      )}

      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          className={iconButtonClass}
          aria-label={`Mi bolsa${cartCount > 0 ? ` (${cartCount})` : ''}`}
          asChild
        >
          {/* Server-rendered link to /cart: a tap before hydration still lands somewhere.
              Once hydrated, a plain click opens the sheet instead; role=button because that is what it does then. */}
          <a
            href="/cart"
            role="button"
            onClick={(e) => {
              if (
                e.defaultPrevented ||
                e.button !== 0 ||
                e.metaKey ||
                e.ctrlKey ||
                e.shiftKey ||
                e.altKey
              )
                return
              e.preventDefault()
              openSheet()
            }}
            onKeyDown={(e) => {
              // role=button promises Space too; links only react to Enter.
              if (e.key !== ' ') return
              e.preventDefault()
              openSheet()
            }}
          >
            <ShoppingBag className="size-5" strokeWidth={1.5} />
          </a>
        </Button>

        <CountBadge count={cartCount} floating className="top-0.5 right-0.5" />
      </div>
    </div>
  )
}
