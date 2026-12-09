import { describe, expect, it } from 'vitest'
import type { Global } from '@/lib/cms/strapi.generated'
import { mapSocialProfiles } from './social-profiles'

const rows = (r: unknown[]) => r as NonNullable<Global['RedesSociales']>

describe('mapSocialProfiles', () => {
  it('orders Instagram then TikTok and builds the profile urls', () => {
    const out = mapSocialProfiles(
      rows([
        { Red: 'TikTok', Usuario: 'invictus', Nombre: 'T', Bio: 'b2' },
        { Red: 'Instagram', Usuario: 'invictus', Nombre: 'I', Bio: 'b1' },
      ])
    )
    expect(out).toEqual([
      {
        network: 'instagram',
        username: 'invictus',
        name: 'I',
        bio: 'b1',
        url: 'https://www.instagram.com/invictus/',
      },
      {
        network: 'tiktok',
        username: 'invictus',
        name: 'T',
        bio: 'b2',
        url: 'https://www.tiktok.com/@invictus',
      },
    ])
  })

  it('trims, strips a leading @ and nulls empty name/bio', () => {
    const [p] = mapSocialProfiles(
      rows([{ Red: 'Instagram', Usuario: '  @inv ', Nombre: ' ', Bio: null }])
    )
    expect(p).toMatchObject({ username: 'inv', name: null, bio: null })
    expect(p.url).toBe('https://www.instagram.com/inv/')
  })

  it('drops rows without Usuario or with an unknown Red', () => {
    expect(
      mapSocialProfiles(
        rows([
          { Red: 'Instagram', Usuario: '  ' },
          { Red: null, Usuario: 'x' },
          { Red: 'Facebook', Usuario: 'x' },
        ])
      )
    ).toEqual([])
  })

  it('returns [] for null or empty', () => {
    expect(mapSocialProfiles(null)).toEqual([])
    expect(mapSocialProfiles([])).toEqual([])
  })
})
