import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Product } from '@/features/product/domain'
import { ProductShelf } from './product-shelf'

const make = (id: string): Product => ({
  id,
  slug: id,
  title: `Pieza ${id}`,
  description: '',
  images: [{ src: '/a.svg', alt: '' }],
  price: 500_000,
})

describe('ProductShelf', () => {
  it('lists the pieces without prices and ends with a "Ver todo" link to the category', () => {
    render(
      <ProductShelf products={['a', 'b'].map(make)} href="/category/anillos" label="Anillos" />
    )
    const items = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(items).toHaveLength(3)
    expect(screen.queryByText(/500\.000/)).not.toBeInTheDocument()
    const last = within(items[2]).getByRole('link')
    expect(last).toHaveAttribute('href', '/category/anillos')
    expect(last).toHaveAccessibleName('Ver todo Anillos')
  })
})
