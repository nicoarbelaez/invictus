import type { Global } from '@/lib/cms/strapi.generated'

export type SocialNetwork = 'instagram' | 'tiktok'

export type SocialProfile = {
  network: SocialNetwork
  username: string
  name: string | null
  bio: string | null
  url: string
}

const ORDER: SocialNetwork[] = ['instagram', 'tiktok']
const URL_OF: Record<SocialNetwork, (u: string) => string> = {
  instagram: (u) => `https://www.instagram.com/${u}/`,
  tiktok: (u) => `https://www.tiktok.com/@${u}`,
}

const clean = (v: string | null | undefined) => v?.trim() || null

export function mapSocialProfiles(rows: Global['RedesSociales'] | undefined): SocialProfile[] {
  return (rows ?? [])
    .flatMap((r) => {
      const network = r.Red?.toLowerCase() as SocialNetwork
      const username = clean(r.Usuario)?.replace(/^@/, '')
      if (!ORDER.includes(network) || !username) return []
      return [
        {
          network,
          username,
          name: clean(r.Nombre),
          bio: clean(r.Bio),
          url: URL_OF[network](username),
        },
      ]
    })
    .sort((a, b) => ORDER.indexOf(a.network) - ORDER.indexOf(b.network))
}
