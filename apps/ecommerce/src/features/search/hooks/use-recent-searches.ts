import { useCallback, useState } from 'react'
import { fold } from '@/features/search/domain/normalize'
import { MAX_QUERY } from './use-search'

export const RECENT_KEY = 'invictus:recent-searches'
const MAX_RECENT = 5

function read(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string').slice(0, MAX_RECENT)
      : []
  } catch {
    return []
  }
}

function write(list: string[]) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list))
  } catch {
    // Private mode or quota: recents are best-effort.
  }
}

/**
 * Last submitted queries, most recent first. Its users (the lazy search panel and the
 * client:only /search island) never render on the server, so storage is read on init.
 */
export function useRecentSearches() {
  const [recent, setRecent] = useState<string[]>(() =>
    typeof window === 'undefined' ? [] : read()
  )

  const add = useCallback((query: string) => {
    const q = query.trim().slice(0, MAX_QUERY)
    if (!q) return
    const key = fold(q)
    const next = [q, ...read().filter((r) => fold(r) !== key)].slice(0, MAX_RECENT)
    write(next)
    setRecent(next)
  }, [])

  const remove = useCallback((query: string) => {
    const key = fold(query)
    const next = read().filter((r) => fold(r) !== key)
    write(next)
    setRecent(next)
  }, [])

  const clear = useCallback(() => {
    write([])
    setRecent([])
  }, [])

  return { recent, add, remove, clear }
}
