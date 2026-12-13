import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { RECENT_KEY, useRecentSearches } from './use-recent-searches'

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('useRecentSearches', () => {
  it('keeps most recent first, dedupes ignoring case/accents and caps at 5', () => {
    const { result } = renderHook(() => useRecentSearches())
    act(() => {
      for (const q of ['a', 'b', 'c', 'd', 'e', ' Añillo ', 'anillo', '  ']) result.current.add(q)
    })
    expect(result.current.recent).toEqual(['anillo', 'e', 'd', 'c', 'b'])
    expect(JSON.parse(localStorage.getItem(RECENT_KEY)!)).toEqual(result.current.recent)
  })

  it('loads stored values after mount and clears them', () => {
    localStorage.setItem(RECENT_KEY, JSON.stringify(['dije', 3]))
    const { result } = renderHook(() => useRecentSearches())
    expect(result.current.recent).toEqual(['dije'])
    act(() => result.current.clear())
    expect(result.current.recent).toEqual([])
    expect(localStorage.getItem(RECENT_KEY)).toBe('[]')
  })

  it('removes one entry ignoring case/accents', () => {
    const { result } = renderHook(() => useRecentSearches())
    act(() => {
      result.current.add('anillo')
      result.current.add('cadena')
    })
    act(() => result.current.remove('ANÍLLO'))
    expect(result.current.recent).toEqual(['cadena'])
    expect(JSON.parse(localStorage.getItem(RECENT_KEY)!)).toEqual(['cadena'])
  })

  it('survives garbage JSON and a throwing storage', () => {
    localStorage.setItem(RECENT_KEY, '{nope')
    const { result } = renderHook(() => useRecentSearches())
    expect(result.current.recent).toEqual([])
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    act(() => result.current.add('cadena'))
    expect(result.current.recent).toEqual(['cadena'])
  })
})
