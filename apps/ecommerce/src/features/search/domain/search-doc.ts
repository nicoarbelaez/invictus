import type { Product, ProductCategoryInfo } from '@/features/product/domain'
import { formatGold, productMetaParts } from '@/features/product/components/product-meta'

/** What the browser needs to find and show one product; built at `astro build`. */
export interface SearchDoc {
  id: string
  slug: string
  title: string
  categoryLabel: string
  /** Secondary words: material, gem, tags, short description. */
  text: string
  /** ["3,2 g", "Oro amarillo 18K"] */
  meta: string[]
  image: string
  price: number
  discount?: number
  /** "Lo más vendido": CMS Destacado or bestSeller. */
  bestSeller: boolean
}

export interface SearchCategory {
  slug: string
  label: string
  image?: string
}

/** The static payload of `/search-index.json`. */
export interface SearchIndex {
  popular: string[]
  /** Folded shopper word to folded catalog word; see `expandQuery`. */
  synonyms: Record<string, string>
  categories: SearchCategory[]
  docs: SearchDoc[]
}

export function toSearchDoc(product: Product, categories: ProductCategoryInfo[]): SearchDoc {
  const category = categories.find((c) => c.slug === product.category)
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    categoryLabel: product.categoryLabel ?? category?.label ?? '',
    text: [
      formatGold(product),
      product.gemstone?.name,
      product.collection,
      ...(product.tags ?? []),
      product.shortDescription,
    ]
      .filter(Boolean)
      .join(' '),
    meta: productMetaParts(product),
    image: product.images[0].src,
    price: product.price,
    discount: product.discount,
    bestSeller: Boolean(product.trust?.featured || product.trust?.bestSeller),
  }
}
