import { describe, expect, it } from 'vitest'
import { normalizeSiteUrl, SITE_URL } from './site'

describe('normalizeSiteUrl', () => {
  it('drops trailing slashes and surrounding spaces', () => {
    expect(normalizeSiteUrl('https://invictusjoyas.com/')).toBe('https://invictusjoyas.com')
    expect(normalizeSiteUrl('  https://invictusjoyas.com///  ')).toBe('https://invictusjoyas.com')
  })

  it('keeps scheme, host, port and path as given, so every environment gets its own domain', () => {
    expect(normalizeSiteUrl('http://localhost:4321')).toBe('http://localhost:4321')
    expect(normalizeSiteUrl('https://staging.example.test/tienda/')).toBe(
      'https://staging.example.test/tienda'
    )
  })

  it('rejects anything that is not an absolute http(s) url, instead of building broken links', () => {
    expect(() => normalizeSiteUrl('')).toThrow(/SITE_URL/)
    expect(() => normalizeSiteUrl('invictusjoyas.com')).toThrow(/SITE_URL/)
    expect(() => normalizeSiteUrl('ftp://invictusjoyas.com')).toThrow(/SITE_URL/)
  })
})

describe('SITE_URL', () => {
  it('comes from the environment (astro:env) and is already normalized', () => {
    expect(SITE_URL).toBe('https://example.test')
  })
})
