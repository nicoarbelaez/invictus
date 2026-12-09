import { CmsProductRepository } from './cms.repository'
import type { ProductRepository } from './product.repository'

export type { ProductRepository } from './product.repository'
export { CmsProductRepository }

export const productRepository: ProductRepository = new CmsProductRepository()
