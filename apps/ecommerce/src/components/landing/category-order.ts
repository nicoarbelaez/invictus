/**
 * Home categories: one lead tile (Cadenas) next to the editorial text, the rest in the rail with
 * Anillos and Aretes first. Falls back to the first category when the lead slug is missing from the
 * CMS, so the block never disappears silently. Every category appears exactly once.
 */
export function homeCategoryOrder<T extends { slug: string }>(
  all: readonly T[],
  leadSlug = 'cadenas',
  railFirst: readonly string[] = ['anillos', 'aretes']
): { lead: T | undefined; rail: T[] } {
  const lead = all.find((c) => c.slug === leadSlug) ?? all[0]
  const rest = all.filter((c) => c !== lead)
  const first = railFirst
    .map((slug) => rest.find((c) => c.slug === slug))
    .filter((c): c is T => c !== undefined)
  return { lead, rail: [...first, ...rest.filter((c) => !first.includes(c))] }
}
