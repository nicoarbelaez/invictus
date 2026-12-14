'use client'

import { useId } from 'react'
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
  const bagFormId = useId()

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
          {/* Progressive enhancement without swapping elements: a native submit button in a GET form
              to /cart works before hydration and without JS; once hydrated it opens the sheet instead. */}
          <button
            type="submit"
            form={bagFormId}
            aria-haspopup="dialog"
            onClick={(e) => {
              e.preventDefault()
              openSheet()
            }}
          >
            <ShoppingBag className="size-5" strokeWidth={1.5} />
          </button>
        </Button>

        <form id={bagFormId} action="/cart" method="get" hidden />
        <CountBadge count={cartCount} floating className="top-0.5 right-0.5" />
      </div>
    </div>
  )
}
