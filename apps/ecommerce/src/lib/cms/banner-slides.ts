import type { Global } from '@/lib/cms/strapi.generated'

export type BannerSlide = {
  src: string
  /** Optional portrait crop used below `md`. */
  mobileSrc: string | null
  /** Desktop / mobile media is a video (rendered muted, looping, no controls). */
  isVideo: boolean
  mobileIsVideo: boolean
  /** From Media Library `alternativeText` (empty = decorative). */
  alt: string
  width: number
  height: number
  title: string | null
  text: string | null
  /** Set only when the slide has a link and copy ("Ver más" by default). */
  ctaLabel: string | null
  href: string | null
  openInNewTab: boolean
}

const clean = (v: string | null | undefined) => v?.trim() || null

export function mapBannerSlides(entity: Global): BannerSlide[] {
  return (entity.CarruselBanner ?? []).flatMap((slide) => {
    const src = clean(slide.Imagen?.url)
    if (!src) return []
    const href = clean(slide.Enlace?.Url)
    const title = clean(slide.Titulo)
    const text = clean(slide.Texto)
    const buttonText = clean(slide.TextoBoton)
    return [
      {
        src,
        mobileSrc: clean(slide.ImagenMovil?.url),
        isVideo: slide.Imagen.mime?.startsWith('video/') ?? false,
        mobileIsVideo: slide.ImagenMovil?.mime?.startsWith('video/') ?? false,
        alt: clean(slide.Imagen.alternativeText) ?? '',
        width: slide.Imagen.width ?? 1600,
        height: slide.Imagen.height ?? 900,
        title,
        text,
        // Image-only slide (no title, text or button text): no CTA, the picture itself is the link.
        ctaLabel: href && (title || text || buttonText) ? (buttonText ?? 'Ver más') : null,
        href,
        openInNewTab: slide.Enlace?.AbrirEnNuevaPestana ?? false,
      },
    ]
  })
}
