import { fold } from '@/features/search/domain/normalize'

/**
 * Text with the start of each word that matches a query term marked.
 * `predicted` inverts it for suggestions: the typed part stays plain and the
 * rest is bold, as Baymard recommends for autocomplete.
 */
export function Highlight({
  text,
  terms,
  predicted = false,
}: {
  text: string
  terms: string[]
  predicted?: boolean
}) {
  const parts = text.split(/([^\p{L}\p{N}]+)/u)
  return (
    <>
      {parts.map((part, i) => {
        const word = fold(part)
        const term = terms.find((t) => word.startsWith(t))
        // fold keeps one character per letter for Spanish text, so lengths line up.
        const cut = term ? Math.min(term.length, part.length) : 0
        const [hit, rest] = [part.slice(0, cut), part.slice(cut)]
        if (predicted) {
          return (
            <span key={i}>
              {hit}
              {rest && <span className="font-semibold">{rest}</span>}
            </span>
          )
        }
        return (
          <span key={i}>
            {hit && <mark className="text-foreground bg-transparent font-semibold">{hit}</mark>}
            {rest}
          </span>
        )
      })}
    </>
  )
}
