'use client'

import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductGrid } from '@/components/share/product-grid'
import { useWishlistStore } from '@/features/product/store'
import { useHydrated } from './use-hydrated'
import type { Product } from '@/features/product/domain'

interface WishlistViewProps {
  products: Product[]
}

export function WishlistView({ products }: WishlistViewProps) {
  const ids = useWishlistStore((state) => state.ids)
  const clear = useWishlistStore((state) => state.clear)

  // localStorage is client-only: wait for mount so the server markup hydrates cleanly.
  const hydrated = useHydrated()

  const wishlistProducts = hydrated ? products.filter((p) => ids.includes(p.id)) : []
  const count = wishlistProducts.length

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-16">
      <div className="mb-8 flex items-end justify-between gap-4 md:mb-12">
        <div>
          <h1 className="font-heading text-[28px] leading-tight font-medium md:text-4xl">
            Favoritos
          </h1>
          {count > 0 && (
            <p className="text-muted-foreground mt-2 text-sm tabular-nums">
              {count} {count === 1 ? 'pieza' : 'piezas'}
            </p>
          )}
        </div>
        {count > 0 && (
          <Button variant="link" className="px-0" onClick={clear}>
            Vaciar lista
          </Button>
        )}
      </div>

      {count > 0 ? (
        <ProductGrid products={wishlistProducts} />
      ) : (
        <div className="border-border flex flex-col items-center gap-4 border-y py-20 text-center">
          <Heart className="text-gold size-8" strokeWidth={1.5} aria-hidden="true" />
          <h2 className="font-heading text-2xl font-medium">Aún no tienes favoritos</h2>
          <p className="text-muted-foreground max-w-sm text-[15px] leading-relaxed">
            Toca el corazón en cualquier pieza para guardarla aquí y encontrarla después.
          </p>
          <Button asChild size="lg" className="mt-2">
            <a href="/">Ver colección</a>
          </Button>
        </div>
      )}
    </div>
  )
}
