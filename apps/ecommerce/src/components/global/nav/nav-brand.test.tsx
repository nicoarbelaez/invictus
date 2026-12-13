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
})
