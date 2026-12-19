'use client'

import { ArrowRight } from 'lucide-react'
import { useWishlistStore } from '@/features/product/store'
import { ProductCard } from '@/features/product/components'
import type { Product } from '@/features/product/domain'

interface ProductShelfProps {
  products: Product[]
  /** Category page the closing tile links to. */
  href: string
  label: string
}

/**
 * Home category shelf: a swipeable row on mobile (the next card peeks), a 4-column grid from md.
 * Always closes with a plain "Ver todo" tile, so 7 pieces + tile fill 4 + 4 on desktop.
 */
export function ProductShelf({ products, href, label }: ProductShelfProps) {
  const { toggle, isLiked } = useWishlistStore()

  return (
    <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-4 md:gap-x-6 md:gap-y-10 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
      {products.map((product) => (
        <li key={product.id} className="w-[65%] shrink-0 snap-start sm:w-[40%] md:w-auto">
          <ProductCard
            product={product}
            liked={isLiked(product.id)}
            onLike={() => toggle(product.id)}
            showcase
          />
        </li>
      ))}
      <li className="w-[65%] shrink-0 snap-start sm:w-[40%] md:w-auto">
        <a
          href={href}
          className="group focus-ring flex aspect-4/5 flex-col justify-center gap-3 px-2"
        >
          <span className="type-label-sm text-muted-foreground">Ver todo</span>{' '}
          <span className="type-label flex items-center gap-3">
            {label}
            <ArrowRight
              aria-hidden="true"
              strokeWidth={1.25}
              className="text-gold size-6 transition-transform duration-250 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </span>
        </a>
      </li>
    </ul>
  )
}
