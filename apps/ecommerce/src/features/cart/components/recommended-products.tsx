'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { ProductGrid } from '@/components/share/product-grid'
import { ProductCard } from '@/features/product/components'
import { useHydrated } from '@/features/product/components/use-hydrated'
import { useWishlistStore } from '@/features/product/store'
import { useCartStore } from '@/features/cart/store'
import type { Product } from '@/features/product/domain'

type Source = 'cart' | 'wishlist'

interface RecommendedProductsProps {
  /** Full catalogue, resolved at build time (SSG: no runtime CMS calls). */
  products: Product[]
  source: Source
  /** Mobile bottom drawer with the same picks, only meaningful on /cart. */
  drawer?: boolean
  limit?: number
}

const HEADING: Record<Source, string> = {
  cart: 'Complementa tu pedido',
  wishlist: 'También te puede gustar',
}

const DRAWER_DELAY_MS = 600

/** Excludes what is already saved; same category as the saved pieces first, then featured, then the rest. */
function pickRecommendations(products: Product[], savedIds: string[], limit: number) {
  const saved = new Set(savedIds)
  const savedCategories = new Set(
    products.filter((p) => saved.has(p.id) && p.category).map((p) => p.category)
  )
  const rank = (p: Product) =>
    (savedCategories.has(p.category) ? 0 : 2) + (p.trust?.featured ? 0 : 1)

  return products
    .filter((p) => !saved.has(p.id))
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, limit)
}

export function RecommendedProducts({
  products,
  source,
  drawer = false,
  limit = 4,
}: RecommendedProductsProps) {
  const hydrated = useHydrated()
  const cartIds = useCartStore((state) => state.items.map((i) => i.productId).join('|'))
  const wishlistIds = useWishlistStore((state) => state.ids)

  const savedIds = source === 'cart' ? cartIds.split('|').filter(Boolean) : wishlistIds
  const picks = hydrated ? pickRecommendations(products, savedIds, limit) : []

  // The cart page with an empty cart shows its own empty state: no upsell there.
  if (picks.length === 0 || (source === 'cart' && savedIds.length === 0)) return null

  return (
    <>
      <section
        aria-labelledby={`recs-${source}`}
        className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-6 md:pb-24"
      >
        <h2
          id={`recs-${source}`}
          className="font-heading mb-6 text-[26px] font-medium md:mb-8 md:text-[32px]"
        >
          {HEADING[source]}
        </h2>
        <ProductGrid products={picks} />
      </section>
      {drawer && <RecommendedDrawer products={picks} />}
    </>
  )
}

/** Opens once per page view, on mobile only; modal so the page behind is locked while it is open. */
function RecommendedDrawer({ products }: { products: Product[] }) {
  const [open, setOpen] = useState(false)
  const { toggle, isLiked } = useWishlistStore()

  useEffect(() => {
    if (!window.matchMedia('(max-width: 767px)').matches) return
    const timer = window.setTimeout(() => setOpen(true), DRAWER_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent className="bg-surface max-h-[85dvh] gap-0 md:hidden">
        <DrawerHeader className="flex-row items-start justify-between gap-4 px-4 pt-3 pb-3 text-left group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left">
          <div>
            <DrawerTitle className="text-xl font-medium">{HEADING.cart}</DrawerTitle>
            <DrawerDescription className="text-[13px]">
              Lo que otros clientes como tú se llevan junto con este pedido.
            </DrawerDescription>
          </div>
          <DrawerClose asChild>
            <Button
              variant="ghost"
              size="icon-lg"
              className="-mt-1 -mr-2"
              aria-label="Cerrar sugerencias"
            >
              <X />
            </Button>
          </DrawerClose>
        </DrawerHeader>
        <ul
          data-vaul-no-drag
          className="grid min-h-0 flex-1 grid-cols-2 gap-3 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        >
          {products.map((product) => (
            <li key={product.id} className="min-w-0">
              <ProductCard
                product={product}
                liked={isLiked(product.id)}
                onLike={() => toggle(product.id)}
              />
            </li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  )
}
