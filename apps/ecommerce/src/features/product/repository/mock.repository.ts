import {
  CATEGORIES,
  type Product,
  type ProductCategorySlug,
  type ProductCategoryInfo,
} from '@/features/product/domain'
import type { ProductRepository } from './product.repository'
import { MOCK_PRODUCTS } from './mock.data'

/** In-memory adapter used when CMS_MOCK=true. Same port as CmsProductRepository. */
export class MockProductRepository implements ProductRepository {
  constructor(
    private readonly products: Product[] = MOCK_PRODUCTS,
    private readonly categories: ProductCategoryInfo[] = [...CATEGORIES]
  ) {}

  async getProducts() {
    return this.products
  }

  async getProductBySlug(slug: string) {
    return this.products.find((p) => p.slug === slug) ?? null
  }

  async getProductsByCategory(category: ProductCategorySlug) {
    return this.products.filter((p) => p.category === category)
  }

  async getCategories() {
    return this.categories
  }

  async getProductsByIds(ids: string[]) {
    return this.products.filter((p) => ids.includes(p.id))
  }

  async searchProducts(query: string) {
    const q = query.toLowerCase()
    return this.products.filter(
      (p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    )
  }
}
