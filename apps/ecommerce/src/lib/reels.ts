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

/** Home feed: Instagram and TikTok take turns (CMS order within each), then any other reel fills in. */
export function pickFeedReels(reels: readonly ReelItem[], n = 3): ReelItem[] {
  const ig = reels.filter((r) => r.network === 'instagram')
  const tt = reels.filter((r) => r.network === 'tiktok')
  const mixed: ReelItem[] = []
  for (let i = 0; i < Math.max(ig.length, tt.length); i++)
    mixed.push(...[ig[i], tt[i]].filter(Boolean))
  return [...mixed, ...reels.filter((r) => r.network === null)].slice(0, n)
}

/**
 * Readable title from a social caption: first segment (before "•", "#" or a line break), with
 * Unicode "bold" letters folded, emoji/symbols dropped, shouting turned into sentence case and
 * karats written "18K". Acronyms without vowels ("RX") stay upper case.
 */
export function reelTitle(caption: string): string {
  const head = caption.normalize('NFKC').split(/[•#\n]/)[0]
  let text = head
    .replace(/[^\p{L}\p{N}\s.,'-]/gu, ' ')
    .replace(/(\p{L})(\d)/gu, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
  const letters = text.replace(/[^\p{L}]/gu, '')
  if (letters && letters === letters.toUpperCase()) {
    text = text
      .split(' ')
      .map((w) => (/^[^AEIOUÁÉÍÓÚ\d]{2,}$/u.test(w) ? w : w.toLowerCase()))
      .join(' ')
  }
  text = text.replace(/\b(\d+)k\b/gi, '$1K')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
