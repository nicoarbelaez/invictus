import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Product } from '@/features/product/domain'
import { ProductCard } from './product-card'

const product: Product = {
  id: 'p1',
  slug: 'anillo-sol',
  title: 'Anillo Sol',
  description: '',
  images: [{ src: '/a.svg', alt: 'Anillo Sol' }],
  price: 850_000,
  metal: { material: 'gold', color: 'yellow', karat: 18, weightGrams: 3.2 },
}

describe('ProductCard', () => {
  it('shows the price and the add-to-bag button by default', () => {
    render(<ProductCard product={product} />)
    expect(screen.getByText(/850\.000/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Añadir a la bolsa' })).toBeInTheDocument()
  })

  it('showcase keeps image, name and attributes but drops price and button', () => {
    render(<ProductCard product={product} showcase />)
    expect(screen.getByText('Anillo Sol')).toBeInTheDocument()
    expect(screen.getByText('Oro amarillo 18K')).toBeInTheDocument()
    expect(screen.queryByText(/850\.000/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Añadir a la bolsa' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Anillo Sol/ })).toHaveAttribute(
      'href',
      '/products/anillo-sol'
    )
  })
})
