import { describe, expect, it } from 'vitest'
import { buildSiteSchema, type SiteSchemaInput } from './site-schema'
import { BRAND } from '@/lib/brand'

const input: SiteSchemaInput = {
  siteUrl: 'https://staging.example.test',
  siteName: 'Invictus Joyas',
  description: 'Joyería en oro 18K en Cali, Colombia.',
  image: 'https://cdn.example.test/og-default.png',
  logoUrl: 'https://cdn.example.test/logo.png',
  phone: '+573001112233',
  whatsappNumber: '573001112233',
  city: 'Cali',
  region: 'Valle del Cauca',
  country: 'Colombia',
  socialUrls: ['https://www.instagram.com/invictusjoyas/', 'https://www.tiktok.com/@invictusjoyas'],
}

describe('buildSiteSchema', () => {
  const { business, website, organization } = buildSiteSchema(input)

  it('is relative to the environment: ids and urls use the given site url, no other host', () => {
    expect(business['@id']).toBe('https://staging.example.test/#business')
    expect(website['@id']).toBe('https://staging.example.test/#website')
    expect(organization['@id']).toBe('https://staging.example.test/#organization')
    for (const node of [business, website, organization]) {
      expect(node.url).toBe('https://staging.example.test')
    }
    expect(JSON.stringify([business, website, organization])).not.toContain('arbelaeznicolas')
  })

  it('describes the business with site-level data, never with a page description or image', () => {
    expect(business['@type']).toEqual(['JewelryStore', 'LocalBusiness'])
    expect(business.description).toBe('Joyería en oro 18K en Cali, Colombia.')
    expect(business.image).toBe('https://cdn.example.test/og-default.png')
    expect(business.logo).toBe('https://cdn.example.test/logo.png')
    expect(business.telephone).toBe('+573001112233')
  })

  it('lists WhatsApp plus every social profile as sameAs, on the business and the organization', () => {
    const expected = [
      'https://wa.me/573001112233',
      'https://www.instagram.com/invictusjoyas/',
      'https://www.tiktok.com/@invictusjoyas',
    ]
    expect(business.sameAs).toEqual(expected)
    expect(organization.sameAs).toEqual(expected)
  })

  it('does not repeat a profile that is already in the list', () => {
    const dup = buildSiteSchema({
      ...input,
      socialUrls: ['https://wa.me/573001112233', 'https://www.tiktok.com/@invictusjoyas'],
    })
    expect(dup.business.sameAs).toEqual([
      'https://wa.me/573001112233',
      'https://www.tiktok.com/@invictusjoyas',
    ])
  })

  it('declares no site search, because the storefront has no /search route', () => {
    expect(website).not.toHaveProperty('potentialAction')
    expect(JSON.stringify(website)).not.toContain('/search')
  })

  it('places the business in the given city, region and country', () => {
    expect(business.address).toMatchObject({
      addressLocality: 'Cali',
      addressRegion: 'Valle del Cauca',
      addressCountry: 'CO',
    })
    expect(business.areaServed).toEqual([
      { '@type': 'City', name: 'Cali' },
      { '@type': 'Country', name: 'Colombia' },
    ])
  })
})

describe('local brand logo', () => {
  it('points to a PNG under /brand built from the site url', () => {
    expect(BRAND.schemaLogo).toBe('/brand/imagotipo-horizontal-color-1024.png')
    expect(new URL(BRAND.schemaLogo, 'https://staging.example.test').href).toBe(
      'https://staging.example.test/brand/imagotipo-horizontal-color-1024.png'
    )
  })
})
