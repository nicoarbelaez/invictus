import type { APIRoute } from 'astro'
import { productRepository } from '@/features/product/repository'
import { getSiteSettings } from '@/lib/cms'
import { DEFAULT_SYNONYMS } from '@/features/search/domain/normalize'
import { toSearchDoc, type SearchIndex } from '@/features/search/domain/search-doc'

/** Static search index, written to dist at `astro build`; the browser never calls Strapi. */
export const GET: APIRoute = async () => {
  const [products, categories, settings] = await Promise.all([
    productRepository.getProducts(),
    productRepository.getCategories(),
    getSiteSettings(),
  ])
  const index: SearchIndex = {
    popular: settings.popularSearches,
    synonyms: { ...DEFAULT_SYNONYMS, ...settings.searchSynonyms },
    categories: categories.map(({ slug, label, image }) => ({ slug, label, image })),
    docs: products.map((product) => toSearchDoc(product, categories)),
  }
  return new Response(JSON.stringify(index), {
    headers: { 'Content-Type': 'application/json' },
  })
}
