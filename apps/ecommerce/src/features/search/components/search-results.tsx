import { useEffect, useState } from 'react'
import { Loader2, Search } from 'lucide-react'
import { InputGroup, InputGroupAddon, InputGroupButton } from '@/components/ui/input-group'
import { ProductGrid } from '@/components/share/product-grid'
import { CategoryCatalog } from '@/features/product/components/category-catalog'
import type { Product } from '@/features/product/domain'
import { MAX_QUERY, useSearch } from '@/features/search/hooks/use-search'
import { useRecentSearches } from '@/features/search/hooks/use-recent-searches'
import { trackEvent } from '@/lib/analytics'
import { SearchNoResults } from './search-no-results'

const readQuery = () =>
  (new URLSearchParams(window.location.search).get('q')?.trim() ?? '').slice(0, MAX_QUERY)

/**
 * /search results: same engine as the header panel, ordered by score ("Relevancia"),
 * with the catalog's filters and sort. Client-only: the query lives in the URL.
 */
export function SearchResults({ products }: { products: Product[] }) {
  const [query] = useState(readQuery)
  const { status, results, index } = useSearch(query)
  const byId = new Map(products.map((p) => [p.id, p]))
  const matched = results.products.map((d) => byId.get(d.id)).filter((p): p is Product => !!p)
  const { add } = useRecentSearches()
  const ready = status === 'ready'
  const count = matched.length

  // Once per page load: remember the query and report it (no network without a provider).
  useEffect(() => {
    if (!ready || !query) return
    add(query)
    trackEvent('search_submit', { q: query, results: count })
    if (count === 0) trackEvent('search_no_results', { q: query })
  }, [ready, query, count, add])

  const flagged = products.filter((p) => p.trust?.featured || p.trust?.bestSeller)
  const bestSellers = (flagged.length > 0 ? flagged : products).slice(0, 4)

  // Bottom space keeps the floating WhatsApp bubble off the last cards on mobile.
  return (
    <div className="flex flex-col gap-6 pb-20 md:gap-8 md:pb-0">
      <header className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="type-page text-balance break-words">
            {query ? `Resultados para «${query}»` : '¿Qué estás buscando?'}
          </h1>
          {status === 'ready' && query && matched.length > 0 && (
            <p className="text-muted-foreground text-sm tabular-nums">
              {matched.length} {matched.length === 1 ? 'pieza' : 'piezas'}
            </p>
          )}
        </div>
        <form role="search" action="/search" method="get" className="max-w-xl">
          <label htmlFor="search-page-input" className="sr-only">
            Buscar en la tienda
          </label>
          <InputGroup className="bg-surface h-11 rounded-lg">
            <InputGroupAddon>
              <InputGroupButton type="submit" size="icon-sm" aria-label="Buscar">
                <Search className="size-5" strokeWidth={1.5} />
              </InputGroupButton>
            </InputGroupAddon>
            <input
              id="search-page-input"
              data-slot="input-group-control"
              name="q"
              maxLength={MAX_QUERY}
              type="search"
              enterKeyHint="search"
              defaultValue={query}
              placeholder="Buscar anillos, cadenas, dijes…"
              className="placeholder:text-muted-foreground h-full min-w-0 flex-1 bg-transparent px-2 text-base outline-none"
            />
          </InputGroup>
        </form>
      </header>

      <div aria-live="polite">
        {query && status === 'loading' && (
          <p className="text-muted-foreground inline-flex items-center gap-2 text-sm">
            <Loader2 className="size-4 animate-spin motion-reduce:animate-none" />
            Buscando…
          </p>
        )}
        {status === 'error' && (
          <p className="text-sm">
            No pudimos cargar el buscador. Recarga la página para intentarlo de nuevo.
          </p>
        )}
      </div>

      {status === 'ready' && query && matched.length > 0 && (
        <CategoryCatalog key={query} products={matched} />
      )}

      {status === 'ready' && query && matched.length === 0 && index && (
        <SearchNoResults query={query} categories={index.categories} />
      )}

      {((status === 'ready' && query && matched.length === 0) || !query) &&
        bestSellers.length > 0 && (
          <section className="flex flex-col gap-4">
            <h2 className="font-heading text-2xl font-medium">Lo más vendido</h2>
            <ProductGrid products={bestSellers} />
          </section>
        )}
    </div>
  )
}
