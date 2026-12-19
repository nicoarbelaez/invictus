import { describe, expect, it } from 'vitest'
import { DEFAULT_BRAND_ASSETS } from '@/lib/brand'
import { brandFor } from './season-brand'
import { SEASONS } from './seasons'

const christmas = SEASONS.find((s) => s.id === 'christmas')!

describe('brandFor', () => {
  it('off-season returns the default files untouched', () => {
    expect(brandFor(null)).toEqual(DEFAULT_BRAND_ASSETS)
    expect(brandFor(null).isotipo).toBe('/icon.svg')
  })

  it('christmas swaps every wolf file for its versioned seasonal one', () => {
    const b = brandFor(christmas)
    const files = [
      b.isotipo,
      b.imagotipo.src,
      b.imagotipo.dark.src,
      b.imagotipoVertical,
      ...Object.values(b.favicons),
    ]
    for (const f of files) expect(f).toMatch(/^\/seasons\/christmas\/.+-christmas-v\d+\.(svg|png)$/)
    expect(b.imagotipo.dark.src).toContain('oscuro')
  })

  it('a season without a brand override keeps the defaults', () => {
    expect(brandFor({ theme: {} })).toEqual(DEFAULT_BRAND_ASSETS)
  })
})
