import { CATEGORIES } from '@/features/product/domain'
import type { ProductRepository } from './product.repository'

/** Stub for builds without a CMS (CMS_MOCK=true): categories exist, no products. */
export const emptyProductRepository: ProductRepository = {
  getProducts: async () => [],
  getProductBySlug: async () => null,
  getProductsByCategory: async () => [],
  getCategories: async () => [...CATEGORIES],
  getProductsByIds: async () => [],
  searchProducts: async () => [],
}
