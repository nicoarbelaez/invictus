import { describe, expect, it } from 'vitest'
import { mapAnnouncement } from './announcement'
import type { Global } from '@/lib/cms/strapi.generated'
import { mapBannerSlides } from './banner-slides'
import { mapPopularSearches } from './popular-searches'
import { mapSearchSynonyms } from './search-synonyms'

const img = (url: string, extra = {}) => ({
  url,
  alternativeText: null,
  width: 1600,
  height: 900,
  ...extra,
})
const slides = (list: unknown[]) => mapBannerSlides({ CarruselBanner: list } as unknown as Global)

describe('mapBannerSlides', () => {
  it('flags video media from the Strapi mime', () => {
    const [s] = slides([
      {
        Imagen: img('https://x/a.mp4', { mime: 'video/mp4' }),
        ImagenMovil: img('https://x/m.jpg', { mime: 'image/jpeg' }),
      },
    ])
    expect(s.isVideo).toBe(true)
    expect(s.mobileIsVideo).toBe(false)
    expect(slides([{ Imagen: img('https://x/a.jpg', { mime: 'image/jpeg' }) }])[0].isVideo).toBe(
      false
    )
  })

  it('returns [] for 0 slides or a null repeatable', () => {
    expect(slides([])).toEqual([])
    expect(mapBannerSlides({ CarruselBanner: null } as unknown as Global)).toEqual([])
  })

  it('maps one full slide', () => {
    expect(
      slides([
        {
          Imagen: img('https://x/a.jpg', { alternativeText: ' Cadena ' }),
          ImagenMovil: img('https://x/m.jpg'),
          Titulo: ' Oro 18K ',
          Texto: ' Para siempre ',
          TextoBoton: ' Comprar ',
          Enlace: { Url: ' /category/cadenas ', AbrirEnNuevaPestana: true },
        },
      ])
    ).toEqual([
      {
        src: 'https://x/a.jpg',
        mobileSrc: 'https://x/m.jpg',
        isVideo: false,
        mobileIsVideo: false,
        alt: 'Cadena',
        width: 1600,
        height: 900,
        title: 'Oro 18K',
        text: 'Para siempre',
        ctaLabel: 'Comprar',
        href: '/category/cadenas',
        openInNewTab: true,
      },
    ])
  })

  it('maps 3 slides in order', () => {
    const out = slides(['a', 'b', 'c'].map((n) => ({ Imagen: img(`https://x/${n}.jpg`) })))
    expect(out.map((s) => s.src)).toEqual(['https://x/a.jpg', 'https://x/b.jpg', 'https://x/c.jpg'])
  })

  it('drops slides without an image', () => {
    const out = slides([
      { Imagen: null, Titulo: 'x' },
      { Imagen: img('  ') },
      { Imagen: img('https://x/a.jpg') },
    ])
    expect(out).toHaveLength(1)
  })

  it('missing mobile image gives null', () => {
    expect(slides([{ Imagen: img('https://x/a.jpg'), ImagenMovil: null }])[0].mobileSrc).toBeNull()
  })

  it('defaults the CTA label to "Ver más" when there is a link and a title', () => {
    const [s] = slides([
      {
        Imagen: img('https://x/a.jpg'),
        Titulo: 'Oro',
        TextoBoton: '  ',
        Enlace: { Url: '/x', AbrirEnNuevaPestana: false },
      },
    ])
    expect(s.ctaLabel).toBe('Ver más')
  })

  it('keeps an image-only slide without CTA label but with its link', () => {
    const [s] = slides([
      { Imagen: img('https://x/a.jpg'), Enlace: { Url: '/x', AbrirEnNuevaPestana: true } },
    ])
    expect(s.ctaLabel).toBeNull()
    expect(s.href).toBe('/x')
    expect(s.openInNewTab).toBe(true)
  })

  it('has no CTA when there is no link', () => {
    const [s] = slides([
      {
        Imagen: img('https://x/a.jpg'),
        TextoBoton: 'Comprar',
        Enlace: { Url: ' ', AbrirEnNuevaPestana: false },
      },
    ])
    expect(s.href).toBeNull()
    expect(s.ctaLabel).toBeNull()
  })

  it('trims blank title and text to null', () => {
    const [s] = slides([{ Imagen: img('https://x/a.jpg'), Titulo: '  ', Texto: '' }])
    expect(s.title).toBeNull()
    expect(s.text).toBeNull()
  })
})

describe('mapAnnouncement', () => {
  const a = (v: string | null) => mapAnnouncement({ AnnouncementBar: v })

  it('maps AnnouncementBar trimmed', () => {
    expect(a(' wow ')).toBe('wow')
  })

  it('empty or null hides the bar (no fallback text)', () => {
    expect(a('  ')).toBe('')
    expect(a(null)).toBe('')
  })
})

describe('mapPopularSearches', () => {
  const texts = (list: unknown) =>
    mapPopularSearches({ BusquedasPopulares: list } as Pick<Global, 'BusquedasPopulares'>)

  it('trims, drops blanks and repeats, keeping CMS order', () => {
    expect(
      texts([
        { id: 1, Texto: ' Cadena cubana ' },
        { id: 2, Texto: '  ' },
        { id: 3, Texto: 'Anillos' },
        { id: 4, Texto: 'Cadena cubana' },
      ])
    ).toEqual(['Cadena cubana', 'Anillos'])
  })

  it('returns [] when the field is unset', () => {
    expect(texts(null)).toEqual([])
  })
})

describe('mapSearchSynonyms', () => {
  const map = (list: unknown) =>
    mapSearchSynonyms({ SinonimosBusqueda: list } as Pick<Global, 'SinonimosBusqueda'>)

  it('folds and trims, drops blanks and self-maps', () => {
    expect(
      map([
        { id: 1, Palabra: ' Churumbela ', Equivale: 'Añillo ' },
        { id: 2, Palabra: '  ', Equivale: 'anillo' },
        { id: 3, Palabra: 'Aro', Equivale: 'aro' },
        { id: 4, Palabra: 'dije', Equivale: '' },
      ])
    ).toEqual({ churumbela: 'anillo' })
  })

  it('returns {} when the field is unset', () => {
    expect(map(null)).toEqual({})
  })
})
