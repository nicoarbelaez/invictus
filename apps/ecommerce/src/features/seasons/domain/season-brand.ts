import { DEFAULT_BRAND_ASSETS, type BrandAssets } from '@/lib/brand'
import { resolveBuildSeason, type Season } from './seasons'

/** Defaults merged with the season override (null = off-season: the defaults, untouched). */
export function brandFor(season: Pick<Season, 'theme'> | null): BrandAssets {
  return { ...DEFAULT_BRAND_ASSETS, ...season?.theme?.brand }
}

let current: BrandAssets | undefined
/** Build-time only (Astro frontmatter): the brand for the season this build resolves to. */
export const currentBrand = () => (current ??= brandFor(resolveBuildSeason()))
