import { describe, expect, it } from 'vitest'
import { getSizeGuide } from './size-guides'

describe('getSizeGuide', () => {
  it('returns a guide for every catalog category', () => {
    for (const slug of ['anillos', 'cadenas', 'aretes', 'pulseras', 'dijes']) {
      expect(getSizeGuide(slug)?.title).toBeTruthy()
    }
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
