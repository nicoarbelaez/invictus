'use client'

import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { ProductGrid } from '@/components/share/product-grid'
import type { Product } from '@/features/product/domain'

import {
  applyCatalogFilters,
  EMPTY_FILTERS,
  PRICE_RANGES,
  SORT_OPTIONS,
  type CatalogFilters,
  type GoldColor,
  type SortKey,
} from './catalog'
import { GOLD_COLOR_LABEL } from './product-meta'

const pill = (active: boolean) =>
  cn(
    'border-border bg-surface focus-visible:ring-ring/50 h-9 rounded-full border px-4 text-sm transition-colors outline-none focus-visible:ring-3 motion-reduce:transition-none',
    active ? 'border-foreground ring-foreground ring-1' : 'hover:border-foreground/40'
  )

interface GroupsProps {
  filters: CatalogFilters
  onChange: (filters: CatalogFilters) => void
  colors: GoldColor[]
  className?: string
}

function FilterGroups({ filters, onChange, colors, className }: GroupsProps) {
  const toggleColor = (color: GoldColor) =>
    onChange({
      ...filters,
      colors: filters.colors.includes(color)
        ? filters.colors.filter((c) => c !== color)
        : [...filters.colors, color],
    })

  return (
    <div className={className}>
      <div role="group" aria-label="Color del oro" className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground mr-1 w-full text-sm md:w-auto">Color del oro</span>
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            aria-pressed={filters.colors.includes(color)}
            onClick={() => toggleColor(color)}
            className={cn(pill(filters.colors.includes(color)), 'capitalize')}
          >
            {GOLD_COLOR_LABEL[color]}
          </button>
        ))}
      </div>

      <div role="group" aria-label="Precio" className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground mr-1 w-full text-sm md:w-auto">Precio</span>
        {PRICE_RANGES.map((range) => (
          <button
            key={range.value}
            type="button"
            aria-pressed={filters.price === range.value}
            onClick={() =>
              onChange({ ...filters, price: filters.price === range.value ? null : range.value })
            }
            className={cn(pill(filters.price === range.value), 'tabular-nums')}
          >
            {range.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function SortSelect({ value, onChange }: { value: SortKey; onChange: (sort: SortKey) => void }) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-sm">
      <span className="text-muted-foreground max-md:sr-only">Ordenar por</span>
      <Select value={value} onValueChange={(v) => onChange(v as SortKey)}>
        <SelectTrigger
          aria-label="Ordenar por"
          className="border-border bg-background hover:bg-muted min-w-0 rounded-full px-4 data-[size=default]:h-9"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="end" className="bg-surface">
          {SORT_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

const pieces = (n: number) => `${n} ${n === 1 ? 'pieza' : 'piezas'}`

/** Client-side filters and sort over the products the static page already ships. */
export function CategoryCatalog({ products }: { products: Product[] }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const visible = applyCatalogFilters(products, filters)
  const colors = (['yellow', 'white', 'rose'] as const).filter((c) =>
    products.some((p) => p.metal?.color === c)
  )
  const activeCount = filters.colors.length + (filters.price ? 1 : 0)
  const setSort = (sort: SortKey) => setFilters({ ...filters, sort })
  const reset = () => setFilters({ ...EMPTY_FILTERS, sort: filters.sort })

  return (
    <div>
      {/* Desktop: horizontal bar above the grid */}
      <div className="border-border mb-10 hidden items-center justify-between gap-8 border-y py-4 md:flex">
        <FilterGroups
          filters={filters}
          onChange={setFilters}
          colors={colors}
          className="flex flex-wrap items-center gap-x-10 gap-y-3"
        />
        <SortSelect value={filters.sort} onChange={setSort} />
      </div>

      {/* Mobile: "Filtrar" opens a bottom drawer */}
      <div className="border-border mb-6 flex items-center justify-between gap-3 border-y py-3 md:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              <SlidersHorizontal aria-hidden="true" />
              Filtrar{activeCount > 0 && ` (${activeCount})`}
            </Button>
          </SheetTrigger>
          <SheetContent
            side="bottom"
            className="bg-surface max-h-[85dvh] overflow-y-auto rounded-t-2xl"
          >
            <SheetHeader className="px-4 pt-5">
              <SheetTitle className="font-heading text-2xl font-medium">Filtrar</SheetTitle>
              <SheetDescription className="sr-only">
                Filtra las piezas por color del oro y precio.
              </SheetDescription>
            </SheetHeader>
            <FilterGroups
              filters={filters}
              onChange={setFilters}
              colors={colors}
              className="space-y-6 px-4"
            />
            <SheetFooter className="border-border flex-row items-center justify-between border-t p-4">
              <Button variant="link" onClick={reset} disabled={activeCount === 0}>
                Limpiar
              </Button>
              <SheetClose asChild>
                <Button size="lg" className="tabular-nums">
                  Ver {pieces(visible.length)}
                </Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
        <SortSelect value={filters.sort} onChange={setSort} />
      </div>

      {activeCount > 0 && (
        <p className="text-muted-foreground mb-6 flex items-center gap-4 text-sm tabular-nums">
          {visible.length} de {pieces(products.length)}
          <Button variant="link" size="sm" onClick={reset}>
            Limpiar filtros
          </Button>
        </p>
      )}

      {visible.length > 0 ? (
        <ProductGrid products={visible} />
      ) : products.length === 0 ? (
        <div className="border-border flex flex-col items-center gap-3 border-y py-16 text-center">
          <p className="font-heading text-2xl font-medium">Aún no hay piezas en esta categoría</p>
          <Button variant="link" asChild>
            <a href="/catalogo">Ver todas las joyas</a>
          </Button>
        </div>
      ) : (
        <div className="border-border flex flex-col items-center gap-3 border-y py-16 text-center">
          <p className="font-heading text-2xl font-medium">No hay piezas con estos filtros</p>
          <Button variant="link" onClick={reset}>
            Limpiar filtros
          </Button>
        </div>
      )}
    </div>
  )
}
