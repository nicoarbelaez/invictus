import type { Product } from './product.schema'

/**
 * The slice of a product that grid/list islands need. Astro serializes island props into the
 * HTML, so pages pass this instead of the full product (long description, video, gemstone,
 * measures, tags, variant detail).
 *
 * Serves: ProductCard (+ image, price, badge, like, add to cart, share), CategoryCatalog filters
 * and sort (metal.color, price, discount, trust.newArrival), SearchResults (id, trust),
 * WishlistView (id), RecommendedProducts (id, category, trust.featured).
 * Do not use it for the product page's main product: it needs everything.
 */
export function toCardProduct(product: Product): Product {
  const { metal, commercial, trust, variants } = product
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    // Only the share text reads it, and only without a short description.
    description: product.shortDescription ?? product.description.slice(0, 160),
    shortDescription: product.shortDescription,
    // Main photo and the hover one.
    images: product.images.slice(0, 2),
    price: product.price,
    discount: product.discount,
    metal,
    weightGrams: product.weightGrams,
    // Cards only branch on "has active options" and the base (no price override) variant.
    variants: variants?.map(({ id, name, active, price }) => ({ id, name, active, price })),
    commercial: commercial && { soldOut: commercial.soldOut },
    trust: trust && {
      featured: trust.featured,
      bestSeller: trust.bestSeller,
      newArrival: trust.newArrival,
    },
    category: product.category,
  }
}
