import { useEffect, useMemo, useState } from 'react'
import type { SearchIndex } from '@/features/search/domain/search-doc'
import type { SearchEngine, SearchResults } from '@/features/search/lib/search-engine'

export type SearchStatus = 'loading' | 'ready' | 'error'

interface Loaded {
  index: SearchIndex
  run: SearchEngine
}

/** Long pasted queries would make fuzzy search scan hundreds of terms. */
export const MAX_QUERY = 80

let loading: Promise<Loaded> | null = null
/** Resolved value, so reopening the panel does not flash "loading". */
let cached: Loaded | null = null

/** Fetches the static index and the engine once per page; call on intent (hover, focus, open). */
export function preloadSearch(): Promise<Loaded> {
  loading ??= Promise.all([
    fetch('/search-index.json', { signal: AbortSignal.timeout(8000) }).then((res) => {
      if (!res.ok) throw new Error(`search-index.json ${res.status}`)
      return res.json() as Promise<SearchIndex>
    }),
    import('@/features/search/lib/search-engine'),
  ])
    .then(async ([index, { createSearchEngine }]) => {
      cached = { index, run: await createSearchEngine(index) }
      return cached
    })
    .catch((err) => {
      loading = null // let the next open try again
      throw err
    })
  return loading
}

const EMPTY: SearchResults = { terms: [], suggestions: [], categories: [], products: [] }

export function useSearch(query: string) {
  const [loaded, setLoaded] = useState<Loaded | null>(cached)
  const [status, setStatus] = useState<SearchStatus>(cached ? 'ready' : 'loading')

  useEffect(() => {
    let active = true
    preloadSearch().then(
      (value) => {
        if (!active) return
        setLoaded(value)
        setStatus('ready')
      },
      () => active && setStatus('error')
    )
    return () => {
      active = false
    }
  }, [])

  const results = useMemo(
    () => (loaded ? loaded.run(query.slice(0, MAX_QUERY)) : EMPTY),
    [loaded, query]
  )
  return { status, results, index: loaded?.index ?? null }
}
