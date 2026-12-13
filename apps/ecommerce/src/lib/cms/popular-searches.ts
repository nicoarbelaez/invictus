import type { Global } from '@/lib/cms/strapi.generated'

/** Global.BusquedasPopulares as trimmed, unique texts in CMS order; [] when unset. */
export function mapPopularSearches(entity: Pick<Global, 'BusquedasPopulares'>): string[] {
  const texts = (entity.BusquedasPopulares ?? []).map((b) => b.Texto?.trim()).filter(Boolean)
  return [...new Set(texts as string[])]
}
