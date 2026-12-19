import { describe, expect, it } from 'vitest'
import { CRYSTAL_SIZES, evictOldest, fadeAlpha, landsOnTop, spriteFor } from './snow-engine'

const rect = { left: 100, right: 300, top: 400 }

describe('landsOnTop', () => {
  it('lands when the flake crosses the top edge inside the horizontal span', () => {
    expect(landsOnTop(150, 395, 402, 2, rect)).toBe(true)
  })
  it('ignores flakes outside the span or that did not cross the edge', () => {
    expect(landsOnTop(50, 395, 402, 2, rect)).toBe(false)
    expect(landsOnTop(150, 300, 310, 2, rect)).toBe(false)
  })
  it('ignores flakes already below the edge (they pass behind the element)', () => {
    expect(landsOnTop(150, 420, 430, 2, rect)).toBe(false)
  })
})

describe('fadeAlpha', () => {
  it('holds at full opacity, then fades linearly to zero', () => {
    expect(fadeAlpha(1000, 4000, 8000)).toBe(1)
    expect(fadeAlpha(8000, 4000, 8000)).toBeCloseTo(0.5)
    expect(fadeAlpha(12000, 4000, 8000)).toBe(0)
    expect(fadeAlpha(99999, 4000, 8000)).toBe(0)
  })
})

describe('evictOldest', () => {
  it('drops the oldest settled flakes beyond the cap', () => {
    const list = [{ born: 3 }, { born: 1 }, { born: 2 }]
    evictOldest(list, 2)
    expect(list.map((f) => f.born).sort()).toEqual([2, 3])
  })
})

describe('spriteFor', () => {
  it('keeps the smallest flakes as soft dots', () => {
    expect(spriteFor(1)).toBe(-1)
    expect(spriteFor(1.7)).toBe(-1)
  })

  it('maps larger flakes to one of the cached crystal sizes, never a size per flake', () => {
    const buckets = new Set([1.8, 2.1, 2.4, 2.7, 3, 3.2].map(spriteFor))
    for (const b of buckets) expect(b).toBeGreaterThanOrEqual(0)
    expect(buckets.size).toBeLessThanOrEqual(CRYSTAL_SIZES.length)
    expect(spriteFor(3.2)).toBeGreaterThan(spriteFor(1.8))
  })
})
