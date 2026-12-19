import { describe, expect, it } from 'vitest'
import { homeCategoryOrder, homeShelves } from './category-order'

const cat = (slug: string) => ({ slug })
const slugs = (list: { slug: string }[]) => list.map((c) => c.slug)

describe('homeCategoryOrder', () => {
  it('leads with Cadenas and opens the rail with Anillos and Aretes', () => {
    const all = ['anillos', 'cadenas', 'pulseras', 'aretes', 'dijes'].map(cat)
    const { lead, rail } = homeCategoryOrder(all)
    expect(lead?.slug).toBe('cadenas')
    expect(slugs(rail)).toEqual(['anillos', 'aretes', 'pulseras', 'dijes'])
  })

  it('falls back to the first category when Cadenas is missing, instead of dropping the block', () => {
    const all = ['pulseras', 'anillos', 'dijes'].map(cat)
    const { lead, rail } = homeCategoryOrder(all)
    expect(lead?.slug).toBe('pulseras')
    expect(slugs(rail)).toEqual(['anillos', 'dijes'])
  })

  it('shows every category exactly once', () => {
    const all = ['cadenas', 'anillos', 'aretes', 'dijes'].map(cat)
    const { lead, rail } = homeCategoryOrder(all)
    expect(new Set([lead!.slug, ...slugs(rail)]).size).toBe(4)
  })

  it('returns no lead for an empty catalog', () => {
    expect(homeCategoryOrder([])).toEqual({ lead: undefined, rail: [] })
  })
})

describe('homeShelves', () => {
  const cats = [
    { slug: 'cadenas', isMain: true },
    { slug: 'anillos', isMain: true },
    { slug: 'aretes', isMain: true },
    { slug: 'otros', isMain: false },
  ]
  const piece = (id: number, category: string) => ({ id: String(id), category })

  it('fills one shelf per main category, in registry order, capped at 7 pieces', () => {
    const products = [
      ...Array.from({ length: 10 }, (_, i) => piece(i, 'anillos')),
      piece(20, 'cadenas'),
    ]
    const shelves = homeShelves(cats, products)
    expect(shelves.map((s) => s.category.slug)).toEqual(['cadenas', 'anillos'])
    expect(shelves[1].products).toHaveLength(7)
    expect(shelves[1].products[0].id).toBe('0')
  })

  it('keeps every row full: 4 to 6 pieces show 3 + "Ver todo" instead of an orphan tile', () => {
    const products = Array.from({ length: 4 }, (_, i) => piece(i, 'cadenas'))
    expect(homeShelves(cats, products)[0].products).toHaveLength(3)
  })

  it('shows everything when a category has fewer than 3 pieces', () => {
    const products = [piece(1, 'cadenas'), piece(2, 'cadenas')]
    expect(homeShelves(cats, products)[0].products).toHaveLength(2)
  })

  it('leaves out otros and categories without pieces', () => {
    const shelves = homeShelves(cats, [piece(1, 'otros'), piece(2, 'aretes')])
    expect(shelves.map((s) => s.category.slug)).toEqual(['aretes'])
  })
})
