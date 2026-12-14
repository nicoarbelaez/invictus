import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Product } from '@/features/product/domain'
import { RecommendedProducts } from './recommended-products'

vi.mock('@/features/product/components/use-hydrated', () => ({ useHydrated: () => true }))
vi.mock('@/features/product/store', () => ({
  useWishlistStore: (select: (s: { ids: string[] }) => unknown) => select({ ids: [] }),
}))
vi.mock('@/features/cart/store', () => ({
  useCartStore: (select: (s: { items: { productId: string }[] }) => unknown) =>
    select({ items: [{ productId: 'saved' }] }),
}))
vi.mock('@/components/share/product-grid', () => ({
  ProductGrid: ({ products }: { products: Product[] }) => (
    <ul data-testid="grid">{products.length}</ul>
  ),
}))
vi.mock('./recommended-drawer', () => ({
  RecommendedDrawer: () => <div role="dialog" aria-label="drawer" />,
}))

const products = [{ id: 'saved' }, { id: 'a' }, { id: 'b' }] as Product[]

describe('RecommendedProducts on /cart', () => {
  it('renders the inline section even when the mobile drawer is enabled', async () => {
    render(<RecommendedProducts products={products} source="cart" drawer />)
    expect(screen.getByRole('heading', { name: 'Complementa tu pedido' })).toBeInTheDocument()
    expect(screen.getByTestId('grid')).toHaveTextContent('2')
    expect(await screen.findByRole('dialog', { name: 'drawer' })).toBeInTheDocument()
  })

  it('renders only the inline section without the drawer', () => {
    render(<RecommendedProducts products={products} source="cart" />)
    expect(screen.getByRole('heading', { name: 'Complementa tu pedido' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
