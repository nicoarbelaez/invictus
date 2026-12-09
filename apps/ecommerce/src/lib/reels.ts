import { cms } from '@/lib/cms/client'
import type { Reel } from '@/lib/cms/strapi.generated'
import type { SocialNetwork } from '@/lib/cms/social-profiles'

export interface ReelItem {
  id: string
  caption: string
  posterUrl: string
  /** Absent on mock reels, which only show the poster. */
  videoUrl?: string
  permalink: string
  /** From the permalink host; null for product links. */
  network: SocialNetwork | null
}

/** MOCK handle: replace with the real Instagram profile. */
export const INSTAGRAM_HANDLE = 'invictusjoyas'
export const INSTAGRAM_PROFILE_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`

function networkOf(url: string): SocialNetwork | null {
  try {
    const host = new URL(url, 'https://x.invalid').hostname
    for (const n of ['instagram', 'tiktok'] as const)
      if (host === `${n}.com` || host.endsWith(`.${n}.com`)) return n
  } catch {
    // malformed Url: no network
  }
  return null
}

/** Drops rows without video or cover; link: Url, else the product page, else the profile. */
export function mapReels(rows: Reel[]): ReelItem[] {
  return rows.flatMap((r) => {
    if (!r.Video?.url || !r.Portada?.url) return []
    const permalink =
      r.Url || (r.Producto?.Slug ? `/products/${r.Producto.Slug}` : INSTAGRAM_PROFILE_URL)
    return [
      {
        id: r.documentId,
        caption: r.Texto ?? '',
        posterUrl: r.Portada.url,
        videoUrl: r.Video.url,
        permalink,
        network: networkOf(permalink),
      },
    ]
  })
}

/** Build-time only (SSG). Any failure returns [] so the section simply does not render. */
export async function getReels(): Promise<ReelItem[]> {
  try {
    const rows = await cms.reels.find({
      populate: {
        Video: { fields: ['url', 'mime'] },
        Portada: { fields: ['url'] },
        Producto: { fields: ['Slug'] },
      },
      filters: { publishedAt: { $notNull: true } },
      sort: ['Orden:asc'],
    })
    return mapReels(rows)
  } catch (err) {
    console.warn('[cms] reels unavailable:', err instanceof Error ? err.message : err)
    return []
  }
}
