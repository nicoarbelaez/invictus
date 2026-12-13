'use client'

import { lazy, Suspense, type ComponentType } from 'react'
import { ProductGrid } from '@/components/share/product-grid'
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

// vaul (the drawer) is only needed on /cart: load it as its own chunk, not in the shared bundle.
const RecommendedDrawer = lazy<ComponentType<{ products: Product[]; title: string }>>(() =>
  // A chunk that no longer exists (after a redeploy) only drops the drawer, not the whole section.
  import('./recommended-drawer').then(
    (m) => ({ default: m.RecommendedDrawer }),
    () => ({ default: () => null })
  )
)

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
        <h2 id={`recs-${source}`} className="type-section mb-6 md:mb-8">
          {HEADING[source]}
        </h2>
        <ProductGrid products={picks} />
      </section>
      {drawer && (
        <Suspense fallback={null}>
          <RecommendedDrawer products={picks} title={HEADING.cart} />
        </Suspense>
      )}
    </>
  )
}
