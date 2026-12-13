import {
  useDeferredValue,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Command as CommandPrimitive } from 'cmdk'
import { ArrowRight, History, Loader2, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { chipVariants } from '@/components/ui/chip'
import { Command, CommandGroup, CommandItem, CommandList } from '@/components/ui/command'
import { InputGroup, InputGroupAddon, InputGroupButton } from '@/components/ui/input-group'
import { cn } from '@/lib/utils'
import { trackEvent } from '@/lib/analytics'
import { MAX_QUERY, useSearch } from '@/features/search/hooks/use-search'
import { useRecentSearches } from '@/features/search/hooks/use-recent-searches'
import { Highlight } from './highlight'
import { SearchNoResults } from './search-no-results'
import { SearchProductRow } from './search-product-row'

export const searchUrl = (query: string) => `/search?q=${encodeURIComponent(query.trim())}`
const go = (url: string) => window.location.assign(url)
/** The static mosaic images come in 400 and 800 widths; tiles here are small. */
const tileImage = (src: string) => src.replace(/-800\.webp$/, '-400.webp')

// Same two columns before and after typing: links on the left, products on the right.
const columnsClass = 'grid grid-cols-1 gap-x-8 md:grid-cols-12'
const leftColumnClass = 'flex min-w-0 flex-col md:col-span-5 lg:col-span-4'
const rightColumnClass = 'min-w-0 md:col-span-7 lg:col-span-8'
const groupClass =
  'p-0 **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:pt-3 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-xs'
// The ui CommandItem appends an invisible check icon that still takes width; hide it here.
const noCheck = '[&>svg:last-child]:hidden'
const itemClass = '[&>svg:last-child]:hidden min-h-10 rounded-md px-2 py-1.5'
const MAX_BEST_SELLERS = 4
/** Wait for typing to settle so "anil" -> "anillo" does not report the partial. */
const NO_RESULTS_DELAY = 800

/**
 * Header search (DESIGN.md §5 Búsqueda). Enter on the default first row opens /search;
 * picking a product opens its page. The engine loads on intent, so the state line
 * always says whether it is loading, ready or failed.
 */
export function SearchPanel({ action }: { action?: ReactNode }) {
  const [query, setQuery] = useState('')
  // The engine takes <1 ms; deferring lets React drop stale renders while typing (INP).
  const deferred = useDeferredValue(query)
  const { status, results, index } = useSearch(deferred)
  const { recent, add, remove, clear } = useRecentSearches()
  const reported = useRef(new Set<string>())
  const search = (text: string) => {
    add(text)
    go(searchUrl(text))
  }
  // cmdk turns every Enter that bubbles to its root into "select the highlighted row".
  const navigated = useRef(false)
  const keepNativeEnter = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && (event.target as HTMLElement).closest('a,button'))
      event.stopPropagation()
  }
  const q = query.trim()
  const { terms, suggestions, categories, products } = results
  const bestSellers = index
    ? (index.docs.filter((d) => d.bestSeller).length
        ? index.docs.filter((d) => d.bestSeller)
        : index.docs
      ).slice(0, MAX_BEST_SELLERS)
    : []
  // Judged on the deferred query the results belong to, so it never flashes while typing.
  const dq = deferred.trim()
  const nothing = status === 'ready' && !!dq && !products.length && !categories.length

  useEffect(() => {
    if (!nothing || reported.current.has(dq)) return
    const timer = setTimeout(() => {
      reported.current.add(dq)
      trackEvent('search_no_results', { q: dq })
    }, NO_RESULTS_DELAY)
    return () => clearTimeout(timer)
  }, [nothing, dq])

  return (
    <Command
      shouldFilter={false}
      loop
      label="Buscar en la tienda"
      className="min-h-0 flex-1 rounded-none! bg-transparent p-0"
    >
      <div
        className="flex shrink-0 items-center gap-2 px-4 pt-2 md:px-6"
        onKeyDown={keepNativeEnter}
      >
        <form
          className="min-w-0 flex-1"
          role="search"
          action="/search"
          method="get"
          onSubmit={(event) => {
            event.preventDefault()
            if (q) search(q)
          }}
        >
          <InputGroup className="bg-surface h-11 rounded-lg">
            <InputGroupAddon>
              <InputGroupButton type="submit" size="icon-sm" aria-label="Buscar">
                <Search className="size-5" strokeWidth={1.5} />
              </InputGroupButton>
            </InputGroupAddon>
            <CommandPrimitive.Input
              maxLength={MAX_QUERY}
              data-slot="input-group-control"
              name="q"
              value={query}
              onValueChange={(value) => {
                navigated.current = false
                setQuery(value)
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') navigated.current = true
                // An empty field submits nothing unless a row was chosen with the arrows.
                if (event.key === 'Enter' && !q && !navigated.current) {
                  event.preventDefault()
                  event.stopPropagation()
                }
              }}
              autoFocus
              enterKeyHint="search"
              placeholder="Buscar anillos, cadenas, dijes…"
              className="placeholder:text-muted-foreground h-full min-w-0 flex-1 bg-transparent px-2 text-base outline-none"
            />
            {query && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="button"
                  size="sm"
                  variant="subtle"
                  className="mr-1 h-8 px-2"
                  onClick={(event) => {
                    setQuery('')
                    event.currentTarget
                      .closest('[data-slot=input-group]')
                      ?.querySelector('input')
                      ?.focus()
                  }}
                >
                  Borrar
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
        </form>
        {action}
      </div>

      {/* Visible state (S6): loading or failed; the match count lives in the Productos heading. */}
      <p
        aria-live="polite"
        className="text-muted-foreground shrink-0 px-4 pt-1.5 text-xs empty:hidden md:px-6"
      >
        {status === 'loading' && q && (
          <span className="inline-flex items-center gap-1.5">
            <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
            Cargando sugerencias…
          </span>
        )}
        {status === 'error' && 'No pudimos cargar las sugerencias. Presiona Enter para buscar.'}
      </p>
      {/* The visible count sits in the "Productos" heading (aria-hidden); announce it here. */}
      <p aria-live="polite" className="sr-only">
        {status === 'ready' && q
          ? `${products.length} ${products.length === 1 ? 'pieza' : 'piezas'}`
          : ''}
      </p>

      <div
        data-testid="search-scroll"
        onKeyDown={keepNativeEnter}
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-3 pb-4 md:px-6"
      >
        <CommandList className="max-h-none overflow-visible">
          {!q && index && (
            <div className={columnsClass}>
              <div className={leftColumnClass}>
                {recent.length > 0 && (
                  <div className="relative">
                    <CommandGroup heading="Búsquedas recientes" className={groupClass}>
                      {recent.map((text) => (
                        // The remove button is a sibling of the option (not nested in it), so
                        // it stays a real Tab stop and never triggers the row's navigation.
                        <div key={text} className="group/recent relative">
                          <CommandItem
                            value={`recent:${text}`}
                            onSelect={() => search(text)}
                            className={cn(itemClass, 'pr-10')}
                          >
                            <History className="text-muted-foreground" strokeWidth={1.5} />
                            <span className="min-w-0 truncate">{text}</span>
                          </CommandItem>
                          <button
                            type="button"
                            aria-label={`Quitar «${text}» de recientes`}
                            onPointerDown={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                            }}
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              remove(text)
                            }}
                            className="text-muted-foreground hover:text-foreground focus-ring absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-full transition-opacity focus-visible:opacity-100 md:opacity-0 md:group-focus-within/recent:opacity-100 md:group-hover/recent:opacity-100"
                          >
                            <X className="size-4" strokeWidth={1.5} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </CommandGroup>
                    <Button
                      type="button"
                      variant="subtle"
                      onClick={clear}
                      className="absolute top-2 right-2 h-auto px-0 text-xs"
                    >
                      Borrar recientes
                    </Button>
                  </div>
                )}
                {index.popular.length > 0 && (
                  <CommandGroup heading="Búsquedas populares" className={groupClass}>
                    {index.popular.map((text) => (
                      <CommandItem
                        key={text}
                        value={`popular:${text}`}
                        onSelect={() => search(text)}
                        className={itemClass}
                      >
                        <Search className="text-muted-foreground" strokeWidth={1.5} />
                        {text}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
                <CommandGroup
                  heading="Categorías"
                  className={cn(
                    groupClass,
                    '[&_[cmdk-group-items]]:flex [&_[cmdk-group-items]]:flex-wrap [&_[cmdk-group-items]]:gap-2'
                  )}
                >
                  {index.categories.slice(0, 8).map((category) => (
                    <CommandItem
                      key={category.slug}
                      value={`category:${category.slug}`}
                      onSelect={() => go(`/category/${category.slug}`)}
                      className={cn(noCheck, chipVariants({ variant: 'media' }), 'w-auto py-0')}
                    >
                      {category.image ? (
                        <img
                          src={tileImage(category.image)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="bg-surface size-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="size-1" />
                      )}
                      <span className="text-sm whitespace-nowrap">{category.label}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </div>
              <div className={rightColumnClass}>
                {bestSellers.length > 0 && (
                  <CommandGroup heading="Lo más vendido" className={groupClass}>
                    {bestSellers.map((doc) => (
                      <CommandItem
                        key={doc.id}
                        value={`product:${doc.id}`}
                        onSelect={() => go(`/products/${doc.slug}`)}
                        className={itemClass}
                      >
                        <SearchProductRow doc={doc} terms={[]} />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </div>
            </div>
          )}

          {q && (
            <div className={columnsClass}>
              <div className={leftColumnClass}>
                <CommandGroup className={groupClass}>
                  <CommandItem
                    value={`all:${q}`}
                    onSelect={() => search(q)}
                    className={cn(itemClass, 'justify-between')}
                  >
                    <span>
                      Ver resultados para <span className="font-semibold">«{q}»</span>
                    </span>
                    <ArrowRight strokeWidth={1.5} />
                  </CommandItem>
                </CommandGroup>
                {suggestions.length > 0 && (
                  <CommandGroup heading="Sugerencias" className={groupClass}>
                    {suggestions.slice(0, 4).map((text) => (
                      <CommandItem
                        key={text}
                        value={`suggestion:${text}`}
                        onSelect={() => go(searchUrl(text))}
                        className={itemClass}
                      >
                        <Highlight text={text} terms={terms} predicted />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
                {categories.length > 0 && (
                  <CommandGroup heading="Categorías" className={groupClass}>
                    {categories.slice(0, 3).map((category) => (
                      <CommandItem
                        key={category.slug}
                        value={`category:${category.slug}`}
                        onSelect={() => go(`/category/${category.slug}`)}
                        className={itemClass}
                      >
                        <Highlight text={category.label} terms={terms} />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </div>

              <div className={rightColumnClass}>
                {products.length > 0 && (
                  <CommandGroup
                    heading={
                      <span className="flex items-baseline justify-between gap-2">
                        <span>Productos</span>
                        <span className="tabular-nums">
                          {products.length} {products.length === 1 ? 'pieza' : 'piezas'}
                        </span>
                      </span>
                    }
                    className={groupClass}
                  >
                    {products.slice(0, 4).map((doc) => (
                      <CommandItem
                        key={doc.id}
                        value={`product:${doc.id}`}
                        onSelect={() => go(`/products/${doc.slug}`)}
                        className={itemClass}
                      >
                        <SearchProductRow doc={doc} terms={terms} />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </div>
            </div>
          )}
        </CommandList>
        {nothing && index && (
          <div className="pt-4">
            <SearchNoResults query={dq} categories={index.categories} />
          </div>
        )}
      </div>
    </Command>
  )
}
