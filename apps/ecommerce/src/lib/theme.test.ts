import { describe, expect, it } from 'vitest'
import { resolveInitialTheme } from './theme'

// The inline pre-paint script in base-head.astro mirrors this logic: keep them in step.
describe('resolveInitialTheme', () => {
  it('defaults to dark', () => {
    expect(resolveInitialTheme({ query: null, stored: undefined })).toBe('dark')
  })
  it('follows a stored darkMode override', () => {
    expect(resolveInitialTheme({ query: null, stored: false })).toBe('light')
    expect(resolveInitialTheme({ query: null, stored: true })).toBe('dark')
  })
  it('?theme= wins over the stored choice', () => {
    expect(resolveInitialTheme({ query: 'light', stored: true })).toBe('light')
    expect(resolveInitialTheme({ query: 'dark', stored: false })).toBe('dark')
  })
  it('ignores an unknown ?theme= value', () => {
    expect(resolveInitialTheme({ query: 'sepia', stored: false })).toBe('light')
    expect(resolveInitialTheme({ query: 'sepia', stored: undefined })).toBe('dark')
  })
})
