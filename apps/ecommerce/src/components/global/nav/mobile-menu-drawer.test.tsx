import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useWishlistStore } from '@/features/product/store'
import { MobileMenuDrawer } from './mobile-menu-drawer'

const categories = [
  { label: 'Anillos', href: '/category/anillos' },
  { label: 'Cadenas', href: '/category/cadenas' },
]

function openMenu(currentPath = '/') {
  render(<MobileMenuDrawer categories={categories} siteName="Invictus" currentPath={currentPath} />)
  fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
}

const section = (name: string) => screen.getByRole('button', { name })

describe('MobileMenuDrawer', () => {
  it('opens with Joyas expanded and lists every category plus the catalog', () => {
    openMenu()
    expect(section('Joyas')).toHaveAttribute('aria-expanded', 'true')
    expect(section('Servicios')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('link', { name: 'Anillos' })).toHaveAttribute(
      'href',
      '/category/anillos'
    )
    expect(screen.getByRole('link', { name: 'Ver todas las joyas' })).toHaveAttribute(
      'href',
      '/catalog'
    )
  })

  it('closes Joyas when Servicios opens, and leaves both closed when Servicios closes', () => {
    openMenu()
    fireEvent.click(section('Servicios'))
    expect(section('Servicios')).toHaveAttribute('aria-expanded', 'true')
    expect(section('Joyas')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('link', { name: /Compramos tu oro/ })).toHaveAttribute(
      'href',
      '/sell-your-gold'
    )

    fireEvent.click(section('Servicios'))
    expect(section('Joyas')).toHaveAttribute('aria-expanded', 'false')
    expect(section('Servicios')).toHaveAttribute('aria-expanded', 'false')
  })

  it('lets Joyas close and reopen from its own trigger', () => {
    openMenu()
    fireEvent.click(section('Joyas'))
    expect(section('Joyas')).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(section('Joyas'))
    expect(section('Joyas')).toHaveAttribute('aria-expanded', 'true')
  })

  it('shows Favoritos as a row with the wishlist count, above Sobre nosotros', () => {
    useWishlistStore.setState({ ids: ['a', 'b'] })
    openMenu()
    const favoritos = screen.getByRole('link', { name: /Favoritos/ })
    expect(favoritos).toHaveAttribute('href', '/wishlist')
    expect(favoritos).toHaveTextContent('2')
    const about = screen.getByRole('link', { name: 'Sobre nosotros' })
    expect(favoritos.compareDocumentPosition(about) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    useWishlistStore.setState({ ids: [] })
  })

  it('shows the wolf logo in the header', () => {
    openMenu()
    expect(screen.getAllByRole('img', { name: 'Invictus' })[0]).toHaveAttribute(
      'src',
      '/brand/imagotipo-horizontal.svg'
    )
  })

  it('links Sobre nosotros outside the sections and marks the current page', () => {
    openMenu('/about')
    expect(screen.getByRole('link', { name: 'Sobre nosotros' })).toHaveAttribute(
      'aria-current',
      'page'
    )
  })
})
