import type { BrandAssets } from '@/lib/brand'

export type SeasonEffect = 'snow'
type MonthDay = readonly [month: number, day: number]

export interface Season {
  id: string
  label: string
  /** Inclusive, in months/days; `from` after `to` means the window crosses the year. */
  window: { from: MonthDay; to: MonthDay }
  effects: readonly SeasonEffect[]
  /** Optional look overrides, applied at build time only. */
  theme?: {
    logo?: { light: string; dark: string }
    tokens?: Record<string, string>
    /** Replaces brand files. Name them `-vN` and bump N when a file changes: browsers cache by URL. */
    brand?: Partial<BrandAssets>
  }
}

/** One entry per season: add a season here and nothing else. */
export const SEASONS = [
  {
    id: 'christmas',
    label: 'Navidad',
    window: { from: [12, 1], to: [1, 6] },
    effects: ['snow'],
    theme: {
      brand: {
        isotipo: '/seasons/christmas/isotipo-christmas-v5.svg',
        imagotipo: {
          src: '/seasons/christmas/imagotipo-horizontal-christmas-v5.svg',
          width: 164,
          height: 75,
          dark: {
            src: '/seasons/christmas/imagotipo-horizontal-oscuro-christmas-v5.svg',
            width: 166,
            height: 74,
          },
        },
        imagotipoVertical: '/seasons/christmas/imagotipo-vertical-christmas-v5.svg',
        favicons: {
          png16: '/seasons/christmas/favicon-16x16-christmas-v5.png',
          png32: '/seasons/christmas/favicon-32x32-christmas-v5.png',
          appleTouch: '/seasons/christmas/apple-touch-icon-christmas-v5.png',
        },
      },
    },
  },
] as const satisfies readonly Season[]

export type SeasonId = (typeof SEASONS)[number]['id']

const key = (month: number, day: number) => month * 100 + day

export function activeSeason(date: Date, registry: readonly Season[] = SEASONS): Season | null {
  const today = key(date.getMonth() + 1, date.getDate())
  return (
    registry.find(({ window: { from, to } }) => {
      const [a, b] = [key(...from), key(...to)]
      return a <= b ? today >= a && today <= b : today >= a || today <= b
    }) ?? null
  )
}

/** Build-time only (Astro frontmatter): `SEASON=<id>` forces a season, `SEASON=none` disables. */
export function resolveBuildSeason(
  env: Record<string, string | undefined> = process.env,
  now = new Date()
): Season | null {
  const forced = env.SEASON
  if (forced === 'none') return null
  return SEASONS.find((s) => s.id === forced) ?? activeSeason(now)
}
