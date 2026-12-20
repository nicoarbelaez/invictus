'use client'

import * as React from 'react'
import { ChevronDown, Menu, ShoppingBag, X } from 'lucide-react'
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
import { cn } from '@/lib/utils'
import { CountBadge } from '@/components/share'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  ABOUT_HREF,
  CATALOG_HREF,
  NavBrand,
  SERVICES,
  WISHLIST_HREF,
  iconButtonClass,
  type NavCategory,
} from '@/components/global/nav'
import type { BrandAssets } from '@/lib/brand'

interface MobileMenuDrawerProps {
  categories: NavCategory[]
  siteName: string
  currentPath: string
  imagotipo?: BrandAssets['imagotipo']
}

/** Section rows: accordion triggers and the plain Favoritos / Sobre nosotros links share one look. */
const sectionClass =
  'flex w-full items-center rounded-sm py-4 font-heading text-2xl font-medium text-foreground focus-ring hover:no-underline'

const itemClass =
  'flex min-h-11 items-center rounded-sm text-base text-foreground/80 focus-ring transition-colors hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:underline link-underline'

// Joyas starts open; it closes like any section (single accordion: opening another closes it).
const DEFAULT_SECTION = 'joyas'

export function MobileMenuDrawer({
  categories,
  siteName,
  currentPath,
  imagotipo,
}: MobileMenuDrawerProps) {
  const wishlistCount = useWishlistStore((state) => state.ids.length)

  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  )

  const openSheet = useCartUIStore((state) => state.openSheet)
  const [section, setSection] = React.useState(DEFAULT_SECTION)
  // Subtype lists start closed; one category open at a time.
  const [openCategory, setOpenCategory] = React.useState<string | null>(null)
  const current = (href: string) => (currentPath === href ? 'page' : undefined)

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
          <NavBrand className="px-1" siteName={siteName} variant="drawer" imagotipo={imagotipo} />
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

        <nav aria-label="Menú principal" className="flex-1 overflow-y-auto px-5 py-2">
          <Accordion type="single" collapsible value={section} onValueChange={setSection}>
            <AccordionItem value="joyas" className="border-b">
              <AccordionTrigger className={sectionClass}>Joyas</AccordionTrigger>
              <AccordionContent className="pb-4 [&_a]:no-underline">
                <ul>
                  {categories.map((category) => {
                    const children = category.children ?? []
                    const open = openCategory === category.href
                    const listId = `sub-${category.href.split('/').pop()}`
                    return (
                      <li key={category.href}>
                        <div className="flex items-center justify-between gap-2">
                          <a
                            href={category.href}
                            aria-current={current(category.href)}
                            className={cn(itemClass, 'flex-1')}
                          >
                            {category.label}
                          </a>
                          {children.length > 0 && (
                            <button
                              type="button"
                              aria-expanded={open}
                              aria-controls={listId}
                              aria-label={`Tipos de ${category.label.toLowerCase()}`}
                              onClick={() => setOpenCategory(open ? null : category.href)}
                              className="focus-ring text-foreground/70 hover:text-foreground flex size-11 items-center justify-center rounded-sm"
                            >
                              <ChevronDown
                                className={cn('size-4 transition-transform', open && 'rotate-180')}
                                strokeWidth={1.5}
                                aria-hidden
                              />
                            </button>
                          )}
                        </div>
                        {children.length > 0 && (
                          <ul
                            id={listId}
                            hidden={!open}
                            className="border-border mb-1 ml-1 border-l pl-4"
                          >
                            {children.map((child) => (
                              <li key={child.href}>
                                <a
                                  href={child.href}
                                  aria-current={current(child.href)}
                                  className={cn(itemClass, 'min-h-10 text-sm')}
                                >
                                  {child.label}
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    )
                  })}
                  <li>
                    <a
                      href={CATALOG_HREF}
                      aria-current={current(CATALOG_HREF)}
                      className={cn(itemClass, 'text-foreground font-medium')}
                    >
                      Ver todas las joyas
                    </a>
                  </li>
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="servicios" className="border-b">
              <AccordionTrigger className={sectionClass}>Servicios</AccordionTrigger>
              <AccordionContent className="pb-4 [&_a]:no-underline">
                <ul>
                  {SERVICES.map((service) => (
                    <li key={service.href}>
                      <a
                        href={service.href}
                        aria-current={current(service.href)}
                        className={cn(itemClass, 'flex-col items-start justify-center py-2')}
                      >
                        <span>{service.label}</span>
                        <span className="text-muted-foreground text-sm">{service.description}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <a
            href={WISHLIST_HREF}
            aria-current={current(WISHLIST_HREF)}
            className={cn(sectionClass, 'justify-between border-b')}
          >
            Favoritos
            <CountBadge count={wishlistCount} className="font-sans" />
          </a>

          <a href={ABOUT_HREF} aria-current={current(ABOUT_HREF)} className={sectionClass}>
            Sobre nosotros
          </a>
        </nav>

        <div className="shrink-0 border-t p-4">
          <SheetClose asChild>
            <Button
              variant="outline"
              className="w-full min-w-0 justify-center gap-2 px-3"
              onClick={openSheet}
            >
              <ShoppingBag strokeWidth={1.5} />
              <span>Mi bolsa</span>
              <CountBadge count={cartCount} className="shrink-0" />
            </Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  )
}
