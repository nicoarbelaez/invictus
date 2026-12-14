import { describe, expect, it } from 'vitest'
import { homeCategoryOrder } from './category-order'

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
    const all = ['cadenas', 'anillos', 'aretes', 'broches'].map(cat)
    const { lead, rail } = homeCategoryOrder(all)
    expect(new Set([lead!.slug, ...slugs(rail)]).size).toBe(4)
  })

  it('returns no lead for an empty catalog', () => {
    expect(homeCategoryOrder([])).toEqual({ lead: undefined, rail: [] })
  })
})
