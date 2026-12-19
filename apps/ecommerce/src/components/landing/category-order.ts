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

/**
 * Home shelves: one per main category (otros stays out, like the nav), in registry order,
 * up to `limit` pieces so the "Ver todo" tile closes a 4 + 4 grid on desktop (3 + tile when short). Empty ones are skipped.
 */
export function homeShelves<
  C extends { slug: string; isMain: boolean },
  P extends { category?: string },
>(categories: readonly C[], products: readonly P[], limit = 7): { category: C; products: P[] }[] {
  return categories
    .filter((c) => c.isMain)
    .map((category) => {
      const all = products.filter((p) => p.category === category.slug)
      // Rows of 4 must close full: 7 + tile, else 3 + tile; under 3 there is nothing to trim.
      const take = all.length >= limit ? limit : all.length >= 3 ? 3 : all.length
      return { category, products: all.slice(0, take) }
    })
    .filter((shelf) => shelf.products.length > 0)
}
