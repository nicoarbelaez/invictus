import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { act } from '@testing-library/react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SearchDoc, SearchIndex } from '@/features/search/domain/search-doc'

const doc: SearchDoc = {
  id: '1',
  slug: 'anillo-sol',
  title: 'Anillo Sol',
  categoryLabel: 'Anillos',
  text: '',
  meta: ['3,2 g', 'Oro amarillo 18K'],
  image: '',
  price: 1000000,
  bestSeller: true,
}
const index: SearchIndex = {
  popular: [],
  synonyms: {},
  categories: [{ slug: 'anillos', label: 'Anillos' }],
  docs: [doc],
}
const mocks = vi.hoisted(() => ({
  empty: false,
  results: { terms: [] as string[], suggestions: [], categories: [], products: [] as SearchDoc[] },
}))

vi.mock('@/features/search/hooks/use-search', () => ({
  MAX_QUERY: 80,
  useSearch: (query: string) => ({
    status: 'ready',
    index,
    results: query
      ? { ...mocks.results, terms: ['anillo'], products: mocks.empty ? [] : [doc] }
      : mocks.results,
  }),
}))

const trackEvent = vi.hoisted(() => vi.fn())
vi.mock('@/lib/analytics', () => ({ trackEvent }))

import { SearchPanel } from './search-panel'
import { RECENT_KEY } from '@/features/search/hooks/use-recent-searches'

beforeAll(() => {
  // cmdk scrolls the selected item into view; jsdom lacks it.
  Element.prototype.scrollIntoView = () => {}
})

describe('SearchPanel', () => {
  it('shows "Lo más vendido" before typing', () => {
    render(<SearchPanel />)
    expect(screen.getByText('Lo más vendido')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Anillo.*Sol/ })).toBeInTheDocument()
  })

  it('lists the product and puts "Ver resultados" first when typing', async () => {
    render(<SearchPanel />)
    await userEvent.type(screen.getByRole('combobox'), 'anillo')
    const options = screen.getAllByRole('option')
    expect(options[0]).toHaveTextContent('Ver resultados para «anillo»')
    expect(screen.getByText('Productos')).toBeInTheDocument()
    expect(options.some((o) => o.textContent?.includes('Anillo Sol'))).toBe(true)
  })

  it('shows recent searches and clears them', async () => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(['cadena', 'dije']))
    render(<SearchPanel />)
    expect(await screen.findByText('Búsquedas recientes')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'cadena' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Quitar «dije» de recientes' }))
    expect(screen.queryByRole('option', { name: 'dije' })).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(RECENT_KEY)!)).toEqual(['cadena'])
    await userEvent.click(screen.getByRole('button', { name: 'Borrar recientes' }))
    expect(screen.queryByText('Búsquedas recientes')).not.toBeInTheDocument()
    expect(localStorage.getItem(RECENT_KEY)).toBe('[]')
  })

  it('hides the recent group when empty', () => {
    render(<SearchPanel />)
    expect(screen.queryByText('Búsquedas recientes')).not.toBeInTheDocument()
  })
})

describe('SearchPanel no-results event', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    mocks.empty = true
    trackEvent.mockClear()
  })
  afterEach(() => {
    vi.useRealTimers()
    mocks.empty = false
  })

  it('fires once after the delay and not for partial queries', async () => {
    render(<SearchPanel />)
    const input = screen.getByRole('combobox')
    await userEvent.type(input, 'anil')
    act(() => void vi.advanceTimersByTime(400))
    await userEvent.type(input, 'lo')
    act(() => void vi.advanceTimersByTime(400))
    expect(trackEvent).not.toHaveBeenCalled()
    act(() => void vi.advanceTimersByTime(800))
    act(() => void vi.advanceTimersByTime(2000))
    expect(trackEvent).toHaveBeenCalledTimes(1)
    expect(trackEvent).toHaveBeenCalledWith('search_no_results', { q: 'anillo' })
  })
})

describe('SearchPanel Enter key', () => {
  it('leaves Enter to the panel buttons instead of selecting a row', async () => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(['cadena', 'dije']))
    render(<SearchPanel />)
    screen.getByRole('button', { name: 'Quitar «dije» de recientes' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(JSON.parse(localStorage.getItem(RECENT_KEY)!)).toEqual(['cadena'])
  })
})
