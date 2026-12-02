export interface Reel {
  id: string
  caption: string
  posterUrl: string
  permalink: string
}

/** MOCK handle: replace with the real Instagram profile. */
export const INSTAGRAM_HANDLE = 'invictusjoyas'
export const INSTAGRAM_PROFILE_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`

/** MOCK reels used when there is no token or CMS_MOCK is true. */
export const MOCK_REELS: Reel[] = [
  'Cadena rolo en oro 18K',
  'Así se ve un solitario de cerca',
  'Empaque y certificado de cada pieza',
  'Aretes para regalar',
  'Pulsera en oro rosa',
  'Un día en el taller',
].map((caption, i) => ({
  id: `mock-reel-${i + 1}`,
  caption,
  posterUrl: `/mock/piece-${(i % 4) + 1}.svg`,
  permalink: INSTAGRAM_PROFILE_URL,
}))

interface InstagramMedia {
  id: string
  caption?: string
  media_type?: string
  thumbnail_url?: string
  permalink?: string
}

/** Keeps VIDEO items that have a poster and a permalink. */
export function mapInstagramMedia(data: InstagramMedia[] | undefined): Reel[] {
  if (!Array.isArray(data)) return []
  return data
    .filter((m) => m.media_type === 'VIDEO' && m.thumbnail_url && m.permalink)
    .map((m) => ({
      id: m.id,
      caption: m.caption ?? '',
      posterUrl: m.thumbnail_url!,
      permalink: m.permalink!,
    }))
}

const GRAPH_URL =
  'https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=12'

/**
 * Build-time only (SSG). Real automation needs INSTAGRAM_ACCESS_TOKEN (Instagram Business/Creator
 * account) and a periodic rebuild to refresh. Without it (or with CMS_MOCK) returns mock reels.
 * Any failure returns [] so the section simply does not render.
 */
export async function getInstagramReels(env: { mock: boolean; token?: string }): Promise<Reel[]> {
  // env is passed in (from astro:env/server) so this module stays testable outside Astro.
  const { mock, token } = env
  if (mock || !token) return MOCK_REELS
  try {
    const res = await fetch(`${GRAPH_URL}&access_token=${token}`, {
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return []
    const json = (await res.json()) as { data?: InstagramMedia[] }
    return mapInstagramMedia(json.data)
  } catch {
    return []
  }
}
