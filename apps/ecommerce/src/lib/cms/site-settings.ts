import { cms } from '@/lib/cms/client'
import { isStrapiError } from '@/lib/cms/errors'
import { oncePerBuild } from '@/lib/cms/once-per-build'
import { mapAnnouncement } from '@/lib/cms/announcement'
import { mapBannerSlides, type BannerSlide } from '@/lib/cms/banner-slides'
import { mapSocialProfiles, type SocialProfile } from '@/lib/cms/social-profiles'
import type { Global } from '@/lib/cms/strapi.generated'

export type SiteSettings = {
  /** TituloCorto — brand / og:site_name / schema name */
  siteName: string
  /** TituloLargo — default document title & og:image:alt */
  titleLong: string
  /** Metadatos.Descripcion — default meta description */
  description: string
  /** Marca.Imagotipo URL */
  logoUrl: string
  /** Marca.Isotipo URL (optional) */
  isotipoUrl: string | null
  /** Global.CarruselBanner slides with a resolvable image URL */
  bannerSlides: BannerSlide[]
  /** Global.RedesSociales: Instagram then TikTok */
  socialProfiles: SocialProfile[]
  /** Global.AnnouncementBar; '' = intentionally empty, hide the bar */
  announcement: string
}

const FALLBACK_PROFILES: SocialProfile[] = [
  {
    network: 'instagram',
    username: 'invictusjoyas',
    name: 'Invictus Joyería',
    bio: 'Joyería y relojería. Oro nacional 18K y oro italiano ley 750, garantizados.',
    url: 'https://www.instagram.com/invictusjoyas/',
  },
  {
    network: 'tiktok',
    username: 'invictusjoyas',
    name: 'Invictus Joyas',
    bio: 'Oro 18K. Cali, Colombia. Garantía para toda la vida.',
    url: 'https://www.tiktok.com/@invictusjoyas',
  },
]

const FALLBACK: SiteSettings = {
  siteName: 'Invictus Joyas',
  titleLong: 'Invictus Joyas | Joyería en Oro 18K en Cali, Colombia',
  description:
    'Joyería en Oro 18K en Cali, Colombia. Cadenas, dijes, aretes, rosarios y joyas personalizadas con garantía de por vida y envíos nacionales.',
  logoUrl: 'https://res.cloudinary.com/dv8ipi5yp/image/upload/f_auto,q_auto/logo_xiedet.png',
  isotipoUrl: null,
  bannerSlides: [],
  socialProfiles: FALLBACK_PROFILES,
  // Only used when the CMS is unreachable; an empty CMS field hides the bar instead.
  announcement: 'Envíos a todo Colombia y al exterior',
}

const GLOBAL_POPULATE = {
  Metadatos: true,
  Marca: {
    populate: {
      Imagotipo: { fields: ['url', 'alternativeText', 'width', 'height'] },
      Isotipo: { fields: ['url', 'alternativeText', 'width', 'height'] },
    },
  },
  CarruselBanner: {
    populate: {
      Imagen: { fields: ['url', 'alternativeText', 'width', 'height'] },
      ImagenMovil: { fields: ['url'] },
      Enlace: true,
    },
  },
  RedesSociales: true,
} as const

function mapGlobal(entity: Global): SiteSettings {
  const meta = entity.Metadatos
  const marca = entity.Marca

  return {
    siteName: meta?.TituloCorto?.trim() || FALLBACK.siteName,
    titleLong: meta?.TituloLargo?.trim() || FALLBACK.titleLong,
    description: meta?.Descripcion?.trim() || FALLBACK.description,
    logoUrl: marca?.Imagotipo?.url || FALLBACK.logoUrl,
    isotipoUrl: marca?.Isotipo?.url ?? null,
    bannerSlides: mapBannerSlides(entity),
    socialProfiles: mapSocialProfiles(entity.RedesSociales),
    announcement: mapAnnouncement(entity),
  }
}

async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const entity = await cms.global.find({ populate: GLOBAL_POPULATE })
    return mapGlobal(entity)
  } catch (err) {
    const detail = isStrapiError(err)
      ? `${err.message}${err.details != null ? ` | ${JSON.stringify(err.details)}` : ''}`
      : err instanceof Error
        ? err.message
        : String(err)
    // SSG: never fail the whole deploy on Global — brand/SEO/banner fall back until CMS schema catches up.
    console.error('[cms] getSiteSettings failed; using FALLBACK —', detail)
    return FALLBACK
  }
}

/** Branding + SEO + banner from Global. Build-time only; see `oncePerBuild`. */
export function getSiteSettings(): Promise<SiteSettings> {
  return oncePerBuild('site-settings', fetchSiteSettings)
}

export { mapBannerSlides }
export type { BannerSlide }
