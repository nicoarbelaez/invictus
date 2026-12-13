import type { Global } from '@/lib/cms/strapi.generated'
import { fold } from '@/features/search/domain/normalize'

/** Global.SinonimosBusqueda as folded shopper word to catalog word; blanks and self-maps dropped. */
export function mapSearchSynonyms(
  entity: Pick<Global, 'SinonimosBusqueda'>
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const s of entity.SinonimosBusqueda ?? []) {
    const word = fold(s.Palabra?.trim() ?? '')
    const target = fold(s.Equivale?.trim() ?? '')
    if (word && target && word !== target) out[word] = target
  }
  return out
}
