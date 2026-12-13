import { describe, expect, it } from 'vitest'
import { EMPTY_FILTERS, type CatalogFilters } from './catalog'
import { filtersFromSearch, searchWithFilters } from './catalog-url'

describe('catalog url state', () => {
  it('round-trips filters', () => {
    const f: CatalogFilters = { colors: ['rose', 'white'], price: '1m-2m', sort: 'price-desc' }
    const search = searchWithFilters('', f)
    expect(search).toBe('?color=rosa,blanco&precio=1m-2m&orden=precio-desc')
    expect(filtersFromSearch(search)).toEqual(f)
  })

  it('omits defaults', () => {
    expect(searchWithFilters('', EMPTY_FILTERS)).toBe('')
  })

  it('accepts repeated and comma color params', () => {
    expect(filtersFromSearch('?color=rosa&color=amarillo,rosa').colors).toEqual(['rose', 'yellow'])
  })

  it('ignores invalid values', () => {
    expect(filtersFromSearch('?color=azul,<b>&precio=gratis&orden=zzz')).toEqual(EMPTY_FILTERS)
  })

  it('preserves q and other params, replacing only filter params', () => {
    const next = searchWithFilters('?q=anillo+oro&color=rosa&x=1', {
      ...EMPTY_FILTERS,
      sort: 'newest',
    })
    expect(new URLSearchParams(next).get('q')).toBe('anillo oro')
    expect(new URLSearchParams(next).get('x')).toBe('1')
    expect(new URLSearchParams(next).get('color')).toBeNull()
    expect(next).toContain('orden=novedades')
  })

  it('keeps q when filters are cleared', () => {
    expect(searchWithFilters('?q=oro&precio=over-2m', EMPTY_FILTERS)).toBe('?q=oro')
  })
})
