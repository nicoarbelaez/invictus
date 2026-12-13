import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BRAND } from '@/lib/brand'
import { NavBrand } from './nav-brand'

describe('NavBrand', () => {
  it('renders the local logotipo with explicit size, eager and high priority', () => {
    render(<NavBrand siteName="Invictus Joyas" variant="desktop" />)
    const img = screen.getByRole('img', { name: 'Invictus Joyas' })
    expect(img).toHaveAttribute('src', BRAND.logo.src)
    expect(img.getAttribute('src')).toBe('/brand/logotipo.svg')
    expect(img).toHaveAttribute('width', '142')
    expect(img).toHaveAttribute('height', '36')
    expect(img).toHaveAttribute('loading', 'eager')
    expect(img).toHaveAttribute('fetchpriority', 'high')
  })

  it('uses the smaller size on mobile (INVICTUS cap ~15 px)', () => {
    render(<NavBrand siteName="Invictus Joyas" variant="mobile" />)
    const img = screen.getByRole('img', { name: 'Invictus Joyas' })
    expect(img).toHaveAttribute('width', '115')
    expect(img).toHaveAttribute('height', '29')
  })

  it('shows the wolf imagotipo in the sidebar at the brand minimum or more, text no bigger than the bar logo', () => {
    render(<NavBrand siteName="Invictus Joyas" variant="drawer" />)
    const img = screen.getByRole('img', { name: 'Invictus Joyas' })
    expect(img).toHaveAttribute('src', '/brand/imagotipo-horizontal.svg')
    const width = Number(img.getAttribute('width'))
    expect(width).toBeGreaterThanOrEqual(140) // brand guide minimum (branding/README.md)
    // Wordmark is 766 of 1252.41 viewBox units: close to the 115 px mobile bar logo, never bigger.
    const wordmark = (width * 766) / 1252.41
    expect(wordmark).toBeLessThanOrEqual(BRAND.logo.mobile.width)
    expect(wordmark).toBeGreaterThanOrEqual(BRAND.logo.mobile.width * 0.85)
    // No stretching: keep the 1252.41 x 530 aspect ratio.
    expect(Math.abs(width / Number(img.getAttribute('height')) - 1252.41 / 530)).toBeLessThan(0.02)
  })
})
