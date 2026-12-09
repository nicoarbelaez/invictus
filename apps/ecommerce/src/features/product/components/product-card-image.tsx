import { useProductCard } from '@/features/product/context'
import { cldImage, cldSrcSet } from '@/lib/media'

// Grid is 2/3/4 columns (ProductGrid): card width ~ 50vw / 33vw / 25vw.
const SIZES = '(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw'
const imgProps = (src: string) => ({
  src: cldImage(src, 800),
  srcSet: cldSrcSet(src),
  sizes: SIZES,
  width: 800,
  height: 1000,
  loading: 'lazy' as const,
  decoding: 'async' as const,
})

/** 4:5 studio photo on the surface; desktop hover reveals the in-use photo (DESIGN.md §5). */
export function ProductCardImage() {
  const { product } = useProductCard()
  const [main, inUse] = product.images

  return (
    <div className="bg-surface relative aspect-4/5 overflow-hidden">
      <img
        {...imgProps(main.src)}
        alt={main.alt}
        className="size-full object-cover object-center"
      />
      {inUse && (
        <img
          {...imgProps(inUse.src)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 hidden size-full object-cover object-center opacity-0 transition-opacity duration-250 ease-out group-hover/card:opacity-100 motion-reduce:transition-none md:block"
        />
      )}
    </div>
  )
}
