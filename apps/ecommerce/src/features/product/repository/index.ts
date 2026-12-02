import { CMS_MOCK } from 'astro:env/server'
import { CmsProductRepository } from './cms.repository'
import { MockProductRepository } from './mock.repository'
import type { ProductRepository } from './product.repository'

export type { ProductRepository } from './product.repository'
export { CmsProductRepository, MockProductRepository }

export const productRepository: ProductRepository = CMS_MOCK
  ? new MockProductRepository()
  : new CmsProductRepository()
