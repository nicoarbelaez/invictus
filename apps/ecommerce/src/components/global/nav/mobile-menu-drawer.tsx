'use client'

import { Heart, Menu, ShoppingBag, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useWishlistStore } from '@/features/product/store'
import { useCartStore, useCartUIStore } from '@/features/cart/store'
import { CountBadge } from '@/components/share'
import {
  CATALOG_HREF,
  GOLD_BUYING_HREF,
  NavBrand,
  iconButtonClass,
  type NavCategory,
} from '@/components/global/nav'

interface MobileMenuDrawerProps {
  categories: NavCategory[]
  siteName: string
  logoUrl: string
  currentPath: string
}

const drawerLinkClass =
  'flex h-12 items-center rounded-md px-3 font-heading text-xl text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:underline decoration-gold underline-offset-[6px]'

export function MobileMenuDrawer({
  categories,
  siteName,
  logoUrl,
  currentPath,
}: MobileMenuDrawerProps) {
  const wishlistCount = useWishlistStore((state) => state.ids.length)

  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  )

  const openSheet = useCartUIStore((state) => state.openSheet)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Abrir menú" className={iconButtonClass}>
          <Menu className="size-5" strokeWidth={1.5} />
        </Button>
      </SheetTrigger>

      <SheetContent
        side="left"
        showCloseButton={false}
        aria-describedby={undefined}
        className="bg-background flex w-80 flex-col gap-0 p-0"
      >
        <SheetHeader className="flex-row items-center justify-between border-b px-3 py-3">
          <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
          <NavBrand className="h-10 px-1" siteName={siteName} logoUrl={logoUrl} />
          <SheetClose asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Cerrar menú"
              className={iconButtonClass}
            >
              <X className="size-5" strokeWidth={1.5} />
            </Button>
          </SheetClose>
        </SheetHeader>

        <nav aria-label="Menú principal" className="flex-1 overflow-y-auto px-3 py-6">
          <ul>
            {[...categories, { label: 'Ver todo', href: CATALOG_HREF }].map((category) => (
              <li key={category.href}>
                <a
                  href={category.href}
                  aria-current={currentPath === category.href ? 'page' : undefined}
                  className={drawerLinkClass}
                >
                  {category.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t pt-6">
            <a
              href={GOLD_BUYING_HREF}
              aria-current={currentPath === GOLD_BUYING_HREF ? 'page' : undefined}
              className={drawerLinkClass}
            >
              Compramos tu oro
            </a>
            <p className="text-muted-foreground px-3 text-sm">
              Cotizamos tus piezas de oro por WhatsApp.
            </p>
          </div>
        </nav>

        <div className="grid shrink-0 grid-cols-2 gap-2 border-t p-4">
          <Button variant="outline" className="w-full min-w-0 justify-center gap-2 px-3" asChild>
            <a href="/wishlist">
              <Heart strokeWidth={1.5} />
              <span>Favoritos</span>
              <CountBadge count={wishlistCount} className="shrink-0" />
            </a>
          </Button>

          <SheetClose asChild>
            <Button
              variant="outline"
              className="w-full min-w-0 justify-center gap-2 px-3"
              onClick={openSheet}
            >
              <ShoppingBag strokeWidth={1.5} />
              <span>Carrito</span>
              <CountBadge count={cartCount} className="shrink-0" />
            </Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  )
}
