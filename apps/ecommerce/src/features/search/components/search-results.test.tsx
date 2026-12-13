import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '@/features/product/domain'

const useSearch = vi.fn()
vi.mock('@/features/search/hooks/use-search', () => ({
  MAX_QUERY: 80,
  useSearch: (q: string) => useSearch(q),
}))

const trackEvent = vi.hoisted(() => vi.fn())
vi.mock('@/lib/analytics', () => ({ trackEvent }))

import { SearchResults } from './search-results'

const make = (id: string, bestSeller = false): Product => ({
  id,
  slug: id,
  title: `Pieza ${id}`,
  description: '',
  images: [{ src: '/a.svg', alt: '' }],
  price: 500_000,
  metal: { material: 'gold', color: 'yellow', karat: 18, weightGrams: 3.2 },
  trust: bestSeller ? { bestSeller: true } : undefined,
})

const products = [make('a'), make('b', true)]
const index = { categories: [{ slug: 'cadenas', label: 'Cadenas' }] }
const setQuery = (q: string) => history.replaceState(null, '', `/search?q=${q}`)

describe('SearchResults', () => {
  beforeEach(() => {
    useSearch.mockReset()
    trackEvent.mockClear()
  })

  it('shows the query and the count', () => {
    setQuery('cadenas')
    useSearch.mockReturnValue({
      status: 'ready',
      index,
      results: { products: [{ id: 'a' }, { id: 'b' }] },
    })
    render(<SearchResults products={products} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('«cadenas»')
    expect(screen.getByText('2 piezas')).toBeInTheDocument()
  })

  it('offers best sellers and WhatsApp when nothing matches', () => {
    setQuery('zzz')
    useSearch.mockReturnValue({ status: 'ready', index, results: { products: [] } })
    render(<SearchResults products={products} />)
    expect(screen.getByRole('heading', { name: 'Lo más vendido' })).toBeInTheDocument()
    expect(screen.getByText('Pieza b')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /whatsapp/i })).toBeInTheDocument()
  })

  it('reports search_submit and search_no_results on load', () => {
    setQuery('zzz')
    useSearch.mockReturnValue({ status: 'ready', index, results: { products: [] } })
    render(<SearchResults products={products} />)
    expect(trackEvent).toHaveBeenCalledWith('search_submit', { q: 'zzz', results: 0 })
    expect(trackEvent).toHaveBeenCalledWith('search_no_results', { q: 'zzz' })
  })
})
