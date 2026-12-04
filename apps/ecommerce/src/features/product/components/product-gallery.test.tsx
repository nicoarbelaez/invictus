import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { Product } from '@/features/product/domain'
import { ProductPageView } from './ProductPageView'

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
})
