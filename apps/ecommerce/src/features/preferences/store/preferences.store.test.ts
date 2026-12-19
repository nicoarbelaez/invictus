import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getPreference,
  setPreference,
  subscribePreference,
  PREFERENCES_KEY,
} from './preferences.store'

beforeEach(() => {
  localStorage.clear()
  setPreference('snow', true)
  localStorage.clear()
})

describe('preferences store', () => {
  it('returns the registry default when nothing is stored', () => {
    expect(getPreference('snow')).toBe(true)
  })
  it('stores an override and persists it under the documented key', () => {
    setPreference('snow', false)
    expect(getPreference('snow')).toBe(false)
    expect(JSON.parse(localStorage.getItem(PREFERENCES_KEY)!).state.values).toEqual({ snow: false })
  })
  it('does not store a value equal to the default', () => {
    setPreference('snow', false)
    setPreference('snow', true)
    expect(JSON.parse(localStorage.getItem(PREFERENCES_KEY)!).state.values).toEqual({})
  })
  it('notifies only when that preference changes', () => {
    const cb = vi.fn()
    const off = subscribePreference('snow', cb)
    setPreference('snow', false)
    expect(cb).toHaveBeenCalledWith(false)
    off()
    setPreference('snow', true)
    expect(cb).toHaveBeenCalledTimes(1)
  })
})

describe('darkMode preference', () => {
  it('is on by default and stores only the light override', () => {
    expect(getPreference('darkMode')).toBe(true)
    setPreference('darkMode', false)
    expect(JSON.parse(localStorage.getItem(PREFERENCES_KEY)!).state.values).toEqual({
      darkMode: false,
    })
    setPreference('darkMode', true)
  })
})
