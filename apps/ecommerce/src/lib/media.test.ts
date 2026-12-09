import { describe, expect, it } from 'vitest'
import { cldImage, cldPoster, cldSrcSet, cldVideo } from './media'

const base = 'https://res.cloudinary.com/demo'
const passthrough = [
  '/uploads/ring.jpg',
  'http://localhost:1337/uploads/ring.jpg',
  '/mock/piece-1.svg',
  '',
  undefined,
]

describe('media', () => {
  it.each([
    [
      'image',
      `${base}/image/upload/ring.jpg`,
      `${base}/image/upload/f_auto,q_auto,c_limit,w_400/ring.jpg`,
    ],
    [
      'image with version',
      `${base}/image/upload/v123/ring.jpg`,
      `${base}/image/upload/f_auto,q_auto,c_limit,w_400/v123/ring.jpg`,
    ],
  ])('cldImage rewrites %s', (_n, src, out) => {
    expect(cldImage(src, 400)).toBe(out)
  })

  it('cldVideo rewrites a video URL', () => {
    expect(cldVideo(`${base}/video/upload/v9/reel.mp4`)).toBe(
      `${base}/video/upload/q_auto,vc_auto,c_limit,w_720/v9/reel.mp4`
    )
  })

  it('cldPoster swaps the extension for .jpg', () => {
    expect(cldPoster(`${base}/video/upload/v9/reel.mp4`)).toBe(
      `${base}/video/upload/so_0,f_auto,q_auto,c_limit,w_720/v9/reel.jpg`
    )
  })

  it('cldSrcSet builds default and custom widths', () => {
    const src = `${base}/image/upload/v1/a.jpg`
    expect(cldSrcSet(src)?.split(', ')).toEqual([
      `${base}/image/upload/f_auto,q_auto,c_limit,w_400/v1/a.jpg 400w`,
      `${base}/image/upload/f_auto,q_auto,c_limit,w_800/v1/a.jpg 800w`,
      `${base}/image/upload/f_auto,q_auto,c_limit,w_1200/v1/a.jpg 1200w`,
    ])
    expect(cldSrcSet(src, [200])).toBe(
      `${base}/image/upload/f_auto,q_auto,c_limit,w_200/v1/a.jpg 200w`
    )
  })

  it.each(passthrough)('passes %j through unchanged', (src) => {
    expect(cldImage(src, 400)).toBe(src)
    expect(cldVideo(src)).toBe(src)
    expect(cldSrcSet(src)).toBeUndefined()
    expect(cldPoster(src)).toBeUndefined()
  })
})
