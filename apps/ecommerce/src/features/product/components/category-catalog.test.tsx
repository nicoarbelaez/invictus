import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { Product } from '@/features/product/domain'
import { CategoryCatalog } from './category-catalog'

const make = (id: string, price: number): Product => ({
  id,
  slug: id,
  title: `Pieza ${id}`,
  description: '',
  images: [{ src: '/a.svg', alt: '' }],
  price,
  metal: { material: 'gold', color: 'yellow', karat: 18, weightGrams: 3.2 },
})

describe('CategoryCatalog empty states', () => {
  it('says the category is empty, without filter wording, when it has no pieces', () => {
    render(<CategoryCatalog products={[]} />)
    expect(screen.getByText('Aún no hay piezas en esta categoría')).toBeInTheDocument()
    expect(screen.queryByText('No hay piezas con estos filtros')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Limpiar filtros' })).not.toBeInTheDocument()
  })

  it('points to the catalog from an empty category', () => {
    render(<CategoryCatalog products={[]} />)
    expect(screen.getByRole('link', { name: /ver todas las joyas/i })).toHaveAttribute(
      'href',
      '/catalogo'
    )
  })

  it('keeps the filter message when filters hide every piece, and clears them', () => {
    render(<CategoryCatalog products={[make('a', 500_000)]} />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Más de $2.000.000' })[0])
    expect(screen.getByText('No hay piezas con estos filtros')).toBeInTheDocument()
    expect(screen.queryByText('Aún no hay piezas en esta categoría')).not.toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: 'Limpiar filtros' })[0])
    expect(screen.getByText('Pieza a')).toBeInTheDocument()
  })

  it('lists the pieces when there are some', () => {
    render(<CategoryCatalog products={[make('a', 500_000), make('b', 800_000)]} />)
    expect(screen.getByText('Pieza a')).toBeInTheDocument()
    expect(screen.getByText('Pieza b')).toBeInTheDocument()
  })
})

describe('CategoryCatalog url state', () => {
  afterEach(() => window.history.replaceState(null, '', '/'))
  const two = [make('a', 500_000), make('b', 2_500_000)]

  it('reads initial filters from the URL', async () => {
    window.history.replaceState(null, '', '/catalogo?precio=over-2m')
    render(<CategoryCatalog products={two} />)
    await waitFor(() => expect(screen.queryByText('Pieza a')).not.toBeInTheDocument())
    expect(screen.getByText('Pieza b')).toBeInTheDocument()
  })

  it('writes filter changes to the URL and keeps q', () => {
    window.history.replaceState(null, '', '/search?q=oro')
    render(<CategoryCatalog products={two} />)
    fireEvent.click(screen.getAllByRole('button', { name: 'Más de $2.000.000' })[0])
    expect(window.location.search).toBe('?q=oro&precio=over-2m')
    fireEvent.click(screen.getAllByRole('button', { name: 'Limpiar filtros' })[0])
    expect(window.location.search).toBe('?q=oro')
  })
})
