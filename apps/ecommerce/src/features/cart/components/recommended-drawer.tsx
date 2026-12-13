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
import { ProductCard } from '@/features/product/components'
import { useWishlistStore } from '@/features/product/store'
import type { Product } from '@/features/product/domain'

const DRAWER_DELAY_MS = 600

/** Opens once per page view, on mobile only; modal so the page behind is locked while it is open. */
export function RecommendedDrawer({ products, title }: { products: Product[]; title: string }) {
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
            <DrawerTitle className="text-xl font-medium">{title}</DrawerTitle>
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
