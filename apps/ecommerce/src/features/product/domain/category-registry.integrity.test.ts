import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CATEGORIES, PRODUCT_TYPES, PRODUCT_TYPE_IDS } from './product-types'

/** Category images are hardcoded in the repo (public/categories), so a typo is a broken tile. */
// vitest runs from apps/ecommerce (import.meta.url is not a file: URL under jsdom)
const PUBLIC_DIR = join(process.cwd(), 'public')
const onDisk = (webPath: string) => existsSync(join(PUBLIC_DIR, webPath))

describe('category registry', () => {
  it('uses unique url-safe slugs and non-empty labels', () => {
    for (const c of CATEGORIES) {
      expect(c.slug, c.slug).toMatch(/^[a-z0-9-]+$/)
      expect(c.label.trim(), c.slug).not.toBe('')
    }
    expect(new Set(CATEGORIES.map((c) => c.slug)).size).toBe(CATEGORIES.length)
  })

  it('has no category that no product type can reach, except the catch-all', () => {
    const reachable = new Set(PRODUCT_TYPE_IDS.map((id) => PRODUCT_TYPES[id].category))
    for (const c of CATEGORIES) expect(reachable.has(c.slug), c.slug).toBe(true)
  })

  it('gives every category a bento image', () => {
    for (const c of CATEGORIES) expect(c.image, `${c.slug} has no image`).toBeTruthy()
  })

  it('points every category image at real files (800w and the 400w sibling)', () => {
    for (const c of CATEGORIES) {
      if (!c.image) continue
      expect(c.image, c.slug).toMatch(/^\/categories\/[a-z0-9-]+-800\.webp$/)
      expect(onDisk(c.image), `${c.slug}: ${c.image}`).toBe(true)
      expect(onDisk(c.image.replace('-800.', '-400.')), `${c.slug}: 400w`).toBe(true)
    }
  })

  it('keeps the mock fallback image the mosaic uses for categories without one', () => {
    expect(onDisk('/mock/piece-1.svg')).toBe(true)
  })
})
