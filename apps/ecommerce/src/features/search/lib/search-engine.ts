import { create, insertMultiple, search } from '@orama/orama'
import { stemmer } from '@orama/stemmers/spanish'
import { expandQuery, fold, words } from '@/features/search/domain/normalize'
import type { SearchCategory, SearchDoc, SearchIndex } from '@/features/search/domain/search-doc'

export interface SearchResults {
  /** Expanded, folded query terms; used to highlight matches. */
  terms: string[]
  suggestions: string[]
  categories: SearchCategory[]
  products: SearchDoc[]
}

/** Only the folded fields are indexed; the doc itself is looked up by id. */
const SCHEMA = { id: 'string', title: 'string', category: 'string', text: 'string' } as const

/** Builds the in-memory index once; ~300 docs insert in a few milliseconds. */
export async function createSearchEngine(index: SearchIndex) {
  const db = create({
    schema: SCHEMA,
    components: { tokenizer: { language: 'spanish', stemming: true, stemmer } },
  })
  await insertMultiple(
    db,
    index.docs.map((doc) => ({
      id: doc.id,
      title: fold(doc.title),
      category: fold(doc.categoryLabel),
      text: fold(doc.text),
    }))
  )
  const byId = new Map(index.docs.map((doc) => [doc.id, doc]))
  const vocabulary = [...new Set([...index.popular, ...index.docs.map((d) => d.categoryLabel)])]

  return function run(query: string, limit = 100): SearchResults {
    const term = expandQuery(query, index.synonyms)
    const terms = words(term)
    if (!terms.length) return { terms, suggestions: [], categories: [], products: [] }

    // Exact words first; one typo per word only when nothing matched, so "oro" never matches "pro".
    const find = (text: string, max: number) => {
      const run = (tolerance: number) =>
        (
          search(db, {
            term: text,
            properties: ['title', 'category', 'text'],
            boost: { title: 3, category: 2 },
            tolerance,
            limit: max,
          }) as { hits: { id: string }[] }
        ).hits
      const exact = run(0)
      return exact.length ? exact : run(1)
    }
    const any = find(term, limit)
    // Orama ORs the words: keep the pieces matching every typed word (or its synonym) if any do.
    const perWord = words(query).map(
      (w) => new Set(find(expandQuery(w, index.synonyms), index.docs.length).map((hit) => hit.id))
    )
    const all = any.filter((hit) => perWord.every((ids) => ids.has(hit.id)))
    const hits = all.length ? all : any
    const products = hits.map((hit) => byId.get(hit.id)).filter((d): d is SearchDoc => !!d)

    const typed = words(query)
    const startsWithTyped = (label: string) => {
      const labelWords = words(label)
      return typed.every((t) => labelWords.some((w) => w.startsWith(t)))
    }
    return {
      terms,
      suggestions: vocabulary.filter(startsWithTyped),
      categories: index.categories.filter(
        (c) => startsWithTyped(c.label) || terms.some((t) => fold(c.label).includes(t))
      ),
      products,
    }
  }
}

export type SearchEngine = Awaited<ReturnType<typeof createSearchEngine>>
