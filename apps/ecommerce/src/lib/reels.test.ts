import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cms } from '@/lib/cms/client'
import { getReels, INSTAGRAM_PROFILE_URL, mapReels } from './reels'

vi.mock('@/lib/cms/client', () => ({ cms: { reels: { find: vi.fn() } } }))

const media = (url: string) => ({ url, mime: 'x' })
const row = (extra: Record<string, unknown> = {}) => ({
  documentId: 'r1',
  Texto: 'Nueva cadena',
  Video: media('https://cdn/v.mp4'),
  Portada: media('https://cdn/p.jpg'),
  Url: 'https://www.instagram.com/reel/abc/',
  Producto: null,
  ...extra,
})

describe('mapReels', () => {
  it('maps a row to a ReelItem', () => {
    expect(mapReels([row()] as never)).toEqual([
      {
        id: 'r1',
        caption: 'Nueva cadena',
        posterUrl: 'https://cdn/p.jpg',
        videoUrl: 'https://cdn/v.mp4',
        permalink: 'https://www.instagram.com/reel/abc/',
        network: 'instagram',
      },
    ])
  })

  it('drops rows without video or cover', () => {
    const rows = [row({ Video: null }), row({ Portada: null }), row({ documentId: 'ok' })]
    expect(mapReels(rows as never).map((r) => r.id)).toEqual(['ok'])
  })

  it('links to the product page, then to the profile, when there is no Url', () => {
    const [product, profile] = mapReels([
      row({ Url: null, Producto: { Slug: 'cadena-rolo' } }),
      row({ Url: null, Texto: null }),
    ] as never)
    expect(product.permalink).toBe('/products/cadena-rolo')
    expect(profile.permalink).toBe(INSTAGRAM_PROFILE_URL)
    expect(profile.caption).toBe('')
  })
})

describe('mapReels network', () => {
  const network = (Url: string | null, extra = {}) =>
    mapReels([row({ Url, ...extra })] as never)[0].network

  it('detects instagram and tiktok from the Url host', () => {
    expect(network('https://www.instagram.com/reel/abc/')).toBe('instagram')
    expect(network('https://www.tiktok.com/@invictusjoyas/video/1')).toBe('tiktok')
    expect(network('https://vm.tiktok.com/abc/')).toBe('tiktok')
  })

  it('is null for product links, the profile fallback, and look-alike hosts', () => {
    expect(network(null, { Producto: { Slug: 'cadena-rolo' } })).toBeNull()
    expect(network(null)).toBe('instagram')
    expect(network('https://notinstagram.com/x')).toBeNull()
  })
})

describe('getReels', () => {
  beforeEach(() => {
    vi.mocked(cms.reels.find).mockReset()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  it('reads published reels sorted by Orden', async () => {
    vi.mocked(cms.reels.find).mockResolvedValue([row()] as never)
    expect(await getReels()).toHaveLength(1)
    expect(cms.reels.find).toHaveBeenCalledWith(
      expect.objectContaining({
        filters: { publishedAt: { $notNull: true } },
        sort: ['Orden:asc'],
      })
    )
  })

  it('returns [] and warns when the CMS fails', async () => {
    vi.mocked(cms.reels.find).mockRejectedValue(new Error('down'))
    expect(await getReels()).toEqual([])
    expect(console.warn).toHaveBeenCalled()
  })
})
