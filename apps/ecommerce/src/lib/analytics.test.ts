import { afterEach, describe, expect, it, vi } from 'vitest'
import { trackEvent } from './analytics'

afterEach(() => {
  delete window.umami
  delete window.plausible
})

describe('trackEvent', () => {
  it('forwards to umami and plausible when present', () => {
    const track = vi.fn()
    const plausible = vi.fn()
    window.umami = { track }
    window.plausible = plausible
    trackEvent('search_no_results', { q: 'anil' })
    expect(track).toHaveBeenCalledWith('search_no_results', { q: 'anil' })
    expect(plausible).toHaveBeenCalledWith('search_no_results', { props: { q: 'anil' } })
  })

  it('does nothing without a provider', () => {
    expect(() => trackEvent('search_submit', { q: 'a', results: 0 })).not.toThrow()
  })
})
