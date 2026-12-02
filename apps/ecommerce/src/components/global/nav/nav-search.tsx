'use client'

import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { iconButtonClass } from '@/components/global/nav'

export function NavSearch() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className={iconButtonClass} aria-label="Buscar">
          <Search className="size-5" strokeWidth={1.5} />
        </Button>
      </SheetTrigger>

      <SheetContent
        side="top"
        showCloseButton={false}
        aria-describedby={undefined}
        className="bg-background gap-0"
      >
        <div className="mx-auto w-full max-w-3xl px-4 py-8 md:px-6 md:py-10">
          <div className="flex items-center justify-between gap-4">
            <SheetTitle className="text-2xl font-normal">Buscar piezas</SheetTitle>
            <SheetClose asChild>
              <Button variant="ghost" size="icon" className={iconButtonClass} aria-label="Cerrar">
                <X className="size-5" strokeWidth={1.5} />
              </Button>
            </SheetClose>
          </div>

          {/* shortcut: /search page does not exist yet; the form is ready for it. */}
          <form action="/search" method="get" role="search" className="mt-5 flex gap-2">
            <label htmlFor="site-search" className="sr-only">
              Buscar en la tienda
            </label>
            <Input
              id="site-search"
              name="q"
              type="search"
              required
              placeholder="Anillos, cadenas, dijes…"
              className="bg-surface h-12 flex-1 rounded-lg px-4 text-base"
            />
            <Button type="submit" size="lg">
              Buscar
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  )
}
