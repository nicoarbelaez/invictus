import { describe, expect, it } from 'vitest'
import { getInstagramReels, mapInstagramMedia, MOCK_REELS } from './instagram'

const video = {
  id: '1',
  caption: 'Nueva cadena',
  media_type: 'VIDEO',
  media_url: 'https://cdn/v.mp4',
  thumbnail_url: 'https://cdn/t.jpg',
  permalink: 'https://www.instagram.com/reel/abc/',
}

describe('mapInstagramMedia', () => {
  it('keeps only videos with a thumbnail and permalink, mapped to Reel', () => {
    const reels = mapInstagramMedia([
      video,
      { ...video, id: '2', media_type: 'IMAGE' },
      { ...video, id: '3', thumbnail_url: undefined },
      { ...video, id: '4', permalink: undefined },
    ])
    expect(reels).toEqual([
      {
        id: '1',
        caption: 'Nueva cadena',
        posterUrl: 'https://cdn/t.jpg',
        permalink: 'https://www.instagram.com/reel/abc/',
      },
    ])
  })

  it('defaults a missing caption to an empty string', () => {
    expect(mapInstagramMedia([{ ...video, caption: undefined }])[0].caption).toBe('')
  })

  it('returns [] for non-array input', () => {
    expect(mapInstagramMedia(undefined)).toEqual([])
  })
})

describe('MOCK_REELS', () => {
  it('has 6 reels with local posters', () => {
    expect(MOCK_REELS).toHaveLength(6)
    expect(MOCK_REELS.every((r) => r.posterUrl.startsWith('/mock/piece-'))).toBe(true)
  })
})

describe('getInstagramReels', () => {
  it('returns mock reels when mocking or without a token', async () => {
    expect(await getInstagramReels({ mock: true, token: 'x' })).toBe(MOCK_REELS)
    expect(await getInstagramReels({ mock: false })).toBe(MOCK_REELS)
  })
})
