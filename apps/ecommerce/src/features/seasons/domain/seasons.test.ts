import { describe, expect, it } from 'vitest'
import { activeSeason, resolveBuildSeason } from './seasons'

const at = (m: number, d: number, y = 2026) => new Date(y, m - 1, d, 12)

describe('activeSeason', () => {
  it.each([
    [11, 30, null],
    [12, 1, 'christmas'],
    [12, 31, 'christmas'],
    [1, 1, 'christmas'],
    [1, 6, 'christmas'],
    [1, 7, null],
    [7, 15, null],
  ])('month %i day %i', (m, d, id) => {
    expect(activeSeason(at(m, d))?.id ?? null).toBe(id)
  })
})

describe('resolveBuildSeason', () => {
  it('forces a season by id', () => {
    expect(resolveBuildSeason({ SEASON: 'christmas' }, at(7, 1))?.id).toBe('christmas')
  })
  it('none disables seasons', () => {
    expect(resolveBuildSeason({ SEASON: 'none' }, at(12, 20))).toBeNull()
  })
  it('falls back to the date, and ignores unknown ids', () => {
    expect(resolveBuildSeason({}, at(12, 20))?.id).toBe('christmas')
    expect(resolveBuildSeason({ SEASON: 'nope' }, at(12, 20))?.id).toBe('christmas')
  })
})
