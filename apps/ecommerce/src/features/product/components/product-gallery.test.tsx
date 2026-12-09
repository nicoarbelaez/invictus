import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Product } from '@/features/product/domain'
import { ProductPageView } from './product-page-view'
import { ProductVideo } from './product-video'

const image = (name: string) => ({ src: `/${name}.jpg`, alt: name })

const product: Product = {
  id: 'p1',
  slug: 'cadena',
  title: 'Cadena',
  description: 'Cadena',
  price: 100000,
  images: [image('base-1'), image('base-2')],
  variants: [
    { id: 'a', name: 'Amarillo' },
    { id: 'b', name: 'Blanco', price: 120000, images: [image('white-1'), image('white-2')] },
  ],
}

const pick = (name: string) => fireEvent.click(screen.getAllByRole('button', { name })[0])
const thumbnail = (n: number) => screen.getByRole('button', { name: `Ver imagen ${n} de 2` })

const play = vi.fn(() => Promise.resolve())
const pause = vi.fn()
let visible: ((entry: Partial<IntersectionObserverEntry>) => void) | undefined

class VisibleObserver {
  constructor(cb: IntersectionObserverCallback) {
    visible = (entry) => cb([entry as IntersectionObserverEntry], this as never)
  }
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  play.mockClear()
  pause.mockClear()
  window.HTMLMediaElement.prototype.play = play
  window.HTMLMediaElement.prototype.pause = pause
})

afterEach(() => vi.unstubAllGlobals())

describe('product gallery', () => {
  it('shows the images of the picked variant, from the first one', () => {
    render(<ProductPageView product={product} />)
    expect(screen.getByRole('img', { name: 'base-1' })).toBeInTheDocument()

    fireEvent.click(thumbnail(2))
    pick('Blanco')
    expect(screen.getByRole('img', { name: 'white-1' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'base-1' })).not.toBeInTheDocument()
    expect(thumbnail(1)).toHaveAttribute('aria-pressed', 'true')

    // A variant without its own images falls back to the product's.
    pick('Amarillo')
    expect(screen.getByRole('img', { name: 'base-1' })).toBeInTheDocument()
  })

  it('adds a final video slide only when the product has a video', () => {
    const { container, rerender } = render(
      <ProductPageView product={{ ...product, video: { src: '/clip.mp4' } }} />
    )
    expect(container.querySelector('video')).toHaveAttribute('src', '/clip.mp4')
    const video = container.querySelector('video')!
    expect(video.muted).toBe(true)
    expect(video).toHaveAttribute('loop')
    expect(video).toHaveAttribute('playsinline')
    expect(video).not.toHaveAttribute('controls')
    expect(screen.getByRole('button', { name: 'Reproducir' })).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Progreso del video' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ver video' })).toBeInTheDocument()

    rerender(<ProductPageView product={product} />)
    expect(container.querySelector('video')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Ver video' })).not.toBeInTheDocument()
  })

  it('opens the reel viewer from "Ver en grande"', () => {
    render(<ProductPageView product={{ ...product, video: { src: '/clip.mp4' } }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ver en grande' }))
    const dialog = screen.getByRole('dialog')
    expect(dialog.querySelector('video')).toHaveAttribute('src', '/clip.mp4')
  })

  it('closes the reel viewer when its backdrop is clicked', async () => {
    render(<ProductPageView product={{ ...product, video: { src: '/clip.mp4' } }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ver en grande' }))
    // Radix arms its outside-pointer listener on the next tick.
    await act(() => new Promise((r) => setTimeout(r, 10)))
    const overlay = document.querySelector('[data-slot=dialog-overlay]')!
    // A running exit animation keeps the overlay mounted when the click lands, as in browsers.
    const real = window.getComputedStyle
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
      const style = real(el, pseudo)
      return el === overlay ? ({ ...style, animationName: 'exit' } as CSSStyleDeclaration) : style
    })
    act(() => {
      overlay.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      overlay.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    vi.restoreAllMocks()
    fireEvent.animationEnd(overlay)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('counts only images in the thumbnail labels and prioritizes the first image', () => {
    const { container } = render(
      <ProductPageView product={{ ...product, video: { src: '/clip.mp4' } }} />
    )
    expect(screen.getByRole('button', { name: 'Ver imagen 2 de 2' })).toBeInTheDocument()
    expect(container.querySelector('img[alt="base-1"]')).toHaveAttribute('fetchpriority', 'high')
    expect(container.querySelector('img[alt="base-2"]')).not.toHaveAttribute('fetchpriority')
  })
})

describe('product video autoplay', () => {
  const mount = (reduced: boolean) => {
    vi.stubGlobal('IntersectionObserver', VisibleObserver)
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: reduced,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    render(<ProductVideo src="/clip.mp4" cover="/c.jpg" active />)
  }

  it('plays once active and visible', () => {
    mount(false)
    act(() => visible?.({ isIntersecting: true, intersectionRatio: 0.8 }))
    expect(play).toHaveBeenCalled()
  })

  it('never plays with prefers-reduced-motion', () => {
    mount(true)
    act(() => visible?.({ isIntersecting: true, intersectionRatio: 0.8 }))
    expect(play).not.toHaveBeenCalled()
  })
})

describe('product video progress bar', () => {
  const mount = () => {
    vi.stubGlobal('IntersectionObserver', VisibleObserver)
    const utils = render(<ProductVideo src="/clip.mp4" cover="/c.jpg" active={false} />)
    return { ...utils, video: utils.container.querySelector('video')! }
  }
  const slider = () =>
    screen.getByRole('slider', { name: 'Progreso del video' }) as HTMLInputElement

  it('picks up a duration that loaded before hydration (no loadedmetadata event)', () => {
    // SSR markup starts loading before React attaches onLoadedMetadata.
    vi.spyOn(HTMLMediaElement.prototype, 'readyState', 'get').mockReturnValue(1)
    vi.spyOn(HTMLMediaElement.prototype, 'duration', 'get').mockReturnValue(12)
    mount()
    expect(slider().max).toBe('12')
  })

  it('seeks the video when the progress input changes, without opening the viewer', () => {
    const { video } = mount()
    act(() => {
      Object.defineProperty(video, 'duration', { value: 20, configurable: true })
      fireEvent.durationChange(video)
    })
    fireEvent.click(slider())
    fireEvent.change(slider(), { target: { value: '7.5' } })
    expect(video.currentTime).toBe(7.5)
    expect(slider().value).toBe('7.5')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('moves the input along with playback', () => {
    const { video } = mount()
    act(() => {
      Object.defineProperty(video, 'duration', { value: 20, configurable: true })
      fireEvent.durationChange(video)
      video.currentTime = 4
      fireEvent.timeUpdate(video)
    })
    expect(slider().value).toBe('4')
  })
})
