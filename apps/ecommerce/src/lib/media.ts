// shortcut: only Cloudinary URLs are optimized; dev /uploads pass through unchanged.
const CLD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/(?:image|video)\/upload\/)(.*)$/

function transform(src: string | undefined, t: string): string | undefined {
  const m = src ? CLD.exec(src) : null
  return m ? `${m[1]}${t}/${m[2]}` : src
}

export function cldImage(src: string | undefined, w: number) {
  return transform(src, `f_auto,q_auto,c_limit,w_${w}`)
}

export function cldSrcSet(src: string | undefined, widths = [400, 800, 1200]) {
  if (!src || !CLD.test(src)) return undefined
  return widths.map((w) => `${cldImage(src, w)} ${w}w`).join(', ')
}

export function cldVideo(src: string | undefined) {
  return transform(src, 'q_auto,vc_auto,c_limit,w_720')
}

/** First-frame JPG of a Cloudinary video. */
export function cldPoster(src: string | undefined) {
  if (!src || !CLD.test(src)) return undefined
  return transform(src, 'so_0,f_auto,q_auto,c_limit,w_720')?.replace(/\.[a-z0-9]+$/i, '.jpg')
}
