import { CMS_MOCK } from 'astro:env/server'
import { CmsProductRepository } from './cms.repository'
import { emptyProductRepository } from './empty.repository'
import type { ProductRepository } from './product.repository'

export type { ProductRepository } from './product.repository'
export { CmsProductRepository }

export const productRepository: ProductRepository = CMS_MOCK
  ? emptyProductRepository
  : new CmsProductRepository()
