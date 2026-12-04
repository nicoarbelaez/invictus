import { describe, expect, it } from 'vitest'
import { CATEGORIES } from './domain/product-types'
import { SIZE_GUIDES, getSizeGuide } from './size-guides'

describe('getSizeGuide', () => {
  it('returns a guide for every catalog category', () => {
    for (const slug of ['anillos', 'cadenas', 'aretes', 'pulseras', 'dijes']) {
      expect(getSizeGuide(slug)?.title).toBeTruthy()
    }
  })

  it('keys every guide by a catalog category', () => {
    const slugs: string[] = CATEGORIES.map((c) => c.slug)
    for (const key of Object.keys(SIZE_GUIDES)) expect(slugs).toContain(key)
  })

  it('returns null for unknown or missing categories', () => {
    expect(getSizeGuide('relojes')).toBeNull()
    expect(getSizeGuide(undefined)).toBeNull()
  })

  it('keeps table rows aligned with their columns', () => {
    for (const slug of ['anillos', 'cadenas', 'aretes', 'pulseras', 'dijes']) {
      const table = getSizeGuide(slug)?.table
      table?.rows.forEach((r) => expect(r).toHaveLength(table.columns.length))
    }
  })
})
