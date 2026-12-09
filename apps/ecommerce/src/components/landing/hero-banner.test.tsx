import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { BannerSlide } from '@/lib/cms/site-settings'
import { HeroBanner } from './hero-banner'

const CLD = 'https://res.cloudinary.com/demo/image/upload/v1'
const slide = (n: number, extra: Partial<BannerSlide> = {}): BannerSlide => ({
  src: `${CLD}/s${n}.jpg`,
  mobileSrc: null,
  isVideo: false,
  mobileIsVideo: false,
  alt: `Banner ${n}`,
  width: 1600,
  height: 900,
  title: null,
  text: null,
  ctaLabel: null,
  href: null,
  openInNewTab: false,
  ...extra,
})
const three = [slide(1), slide(2), slide(3)]

describe('HeroBanner', () => {
  it('renders one slide statically, without carousel controls', () => {
    render(<HeroBanner slides={[slide(1)]} />)
    expect(screen.queryByRole('region')).toBeNull()
    expect(screen.queryAllByRole('button')).toHaveLength(0)
    expect(screen.getByAltText('Banner 1')).toBeInTheDocument()
  })

  it('renders a labelled carousel with dots and no pause toggle for 3 slides', () => {
    render(<HeroBanner slides={three} />)
    expect(screen.getByRole('region', { name: 'Banners destacados' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /^Ir al banner \d$/ })).toHaveLength(3)
    expect(screen.getByRole('button', { name: 'Ir al banner 1' })).toHaveAttribute(
      'aria-current',
      'true'
    )
    expect(screen.queryByRole('button', { name: /Pausar|Reproducir/ })).toBeNull()
  })

  it('groups the dots in one labelled control group', () => {
    render(<HeroBanner slides={three} />)
    const group = screen.getByRole('group', { name: 'Controles del carrusel' })
    expect(within(group).getAllByRole('button', { name: /^Ir al banner \d$/ })).toHaveLength(3)
  })

  it('labels the arrows in Spanish', () => {
    render(<HeroBanner slides={three} />)
    expect(screen.getByRole('button', { name: 'Banner anterior' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Banner siguiente' })).toBeInTheDocument()
  })

  it('keeps controls but no scrim for image-only slides in a carousel', () => {
    const { container } = render(<HeroBanner slides={three} />)
    expect(container.querySelector('[data-slot="banner-scrim"]')).toBeNull()
    expect(screen.getByRole('group', { name: 'Controles del carrusel' })).toBeInTheDocument()
  })

  it('only the first image is eager with high fetch priority', () => {
    render(<HeroBanner slides={three} />)
    const imgs = screen.getAllByRole('img')
    expect(imgs[0]).toHaveAttribute('fetchpriority', 'high')
    expect(imgs[0]).toHaveAttribute('loading', 'eager')
    expect(imgs[1]).toHaveAttribute('loading', 'lazy')
    expect(imgs[1]).not.toHaveAttribute('fetchpriority')
  })

  it('has no scrim or text without copy or link', () => {
    const { container } = render(<HeroBanner slides={[slide(1)]} />)
    expect(container.querySelector('[data-slot="banner-scrim"]')).toBeNull()
  })

  it('shows the scrim, title and CTA when the slide has copy and a link', () => {
    const { container } = render(
      <HeroBanner
        slides={[
          slide(1, {
            title: 'Oro 18K',
            ctaLabel: 'Ver más',
            href: 'https://x.co',
            openInNewTab: true,
          }),
        ]}
      />
    )
    expect(container.querySelector('[data-slot="banner-scrim"]')).not.toBeNull()
    expect(screen.getByRole('heading', { level: 2, name: 'Oro 18K' })).toBeInTheDocument()
    const cta = screen.getByRole('link', { name: 'Ver más' })
    expect(cta).toHaveAttribute('target', '_blank')
    expect(cta).toHaveAttribute('rel', 'noopener')
  })

  it('makes an image-only slide with a link one link over the image', () => {
    render(<HeroBanner slides={[slide(1, { href: '/category/dijes', openInNewTab: true })]} />)
    const link = screen.getByRole('link', { name: 'Banner 1' })
    expect(link).toHaveAttribute('href', '/category/dijes')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  it('opens an image-only link in the same window by default, with a fallback name', () => {
    render(<HeroBanner slides={[slide(1, { alt: '', href: '/x' })]} />)
    const link = screen.getByRole('link', { name: 'Ver promoción' })
    expect(link).not.toHaveAttribute('target')
    expect(link).not.toHaveAttribute('rel')
  })

  it('keeps the CTA as the only link on a slide with text', () => {
    render(<HeroBanner slides={[slide(1, { title: 'Oro', ctaLabel: 'Ver más', href: '/x' })]} />)
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Ver más' })).toBeInTheDocument()
  })

  it('adds a mobile <source> only with a mobile image', () => {
    const { container, rerender } = render(<HeroBanner slides={[slide(1)]} />)
    expect(container.querySelector('source')).toBeNull()
    rerender(<HeroBanner slides={[slide(1, { mobileSrc: `${CLD}/m.jpg` })]} />)
    expect(container.querySelector('source')).toHaveAttribute('media', '(max-width: 767px)')
  })
})

describe('HeroBanner mobile layout and video', () => {
  const withText = slide(1, { title: 'Oro 18K', ctaLabel: 'Ver más', href: '/x' })

  it('overlays the text on the photo with a fixed mobile height', () => {
    const { container } = render(<HeroBanner slides={[withText]} />)
    const text = screen.getByRole('heading', { level: 2 }).closest('[data-slot="banner-text"]')
    expect(text).toHaveClass('absolute', 'text-primary-foreground')
    expect(container.querySelector('[data-slot="banner-scrim"]')).not.toHaveClass('hidden')
    expect(container.firstElementChild).toHaveClass('aspect-4/5')
  })

  it('anchors the dots at the bottom of the slide area', () => {
    render(<HeroBanner slides={three} />)
    const group = screen.getByRole('group', { name: 'Controles del carrusel' })
    expect(group).toHaveClass('bottom-3', 'md:bottom-5')
    expect(group.className).not.toMatch(/top-/)
  })

  it('renders a video slide as a muted looping autoplay video without controls', () => {
    const { container } = render(
      <HeroBanner slides={[slide(1, { src: `${CLD}/v.mp4`, isVideo: true })]} />
    )
    const video = container.querySelector('video') as HTMLVideoElement
    expect(video).not.toBeNull()
    expect(video.muted).toBe(true)
    expect(video).toHaveAttribute('loop')
    expect(video).toHaveAttribute('playsinline')
    expect(video).toHaveAttribute('autoplay')
    expect(video).not.toHaveAttribute('controls')
    expect(container.querySelector('img')).toBeNull()
  })

  it('pairs a mobile video with the desktop image via CSS', () => {
    const { container } = render(
      <HeroBanner slides={[slide(1, { mobileSrc: `${CLD}/m.mp4`, mobileIsVideo: true })]} />
    )
    expect(container.querySelector('video')).toHaveClass('md:hidden')
    expect(container.querySelector('img')).toHaveClass('hidden', 'md:block')
  })

  it('does not autoplay a video under prefers-reduced-motion', () => {
    const original = window.matchMedia
    window.matchMedia = ((q: string) => ({
      ...original(q),
      matches: true,
    })) as typeof window.matchMedia
    try {
      const { container } = render(
        <HeroBanner slides={[slide(1, { src: `${CLD}/v.mp4`, isVideo: true })]} />
      )
      expect(container.querySelector('video')).not.toHaveAttribute('autoplay')
    } finally {
      window.matchMedia = original
    }
  })
})

describe('HeroBanner reduced motion', () => {
  it('does not autoplay under prefers-reduced-motion', () => {
    const original = window.matchMedia
    window.matchMedia = ((q: string) => ({
      ...original(q),
      matches: true,
    })) as typeof window.matchMedia
    try {
      render(<HeroBanner slides={three} />)
      expect(screen.queryByRole('button', { name: /Pausar|Reproducir/ })).toBeNull()
      expect(screen.getAllByRole('button', { name: /^Ir al banner \d$/ })).toHaveLength(3)
    } finally {
      window.matchMedia = original
    }
  })
})
