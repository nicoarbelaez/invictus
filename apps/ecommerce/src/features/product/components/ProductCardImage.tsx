import { useProductCard } from '@/features/product/context'

/** 4:5 studio photo on the surface; desktop hover reveals the in-use photo (DESIGN.md §5). */
export function ProductCardImage() {
  const { product } = useProductCard()
  const [main, inUse] = product.images

  return (
    <div className="bg-surface relative aspect-4/5 overflow-hidden">
      <img
        src={main.src}
        alt={main.alt}
        loading="lazy"
        className="size-full object-cover object-center"
      />
      {inUse && (
        <img
          src={inUse.src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 hidden size-full object-cover object-center opacity-0 transition-opacity duration-250 ease-out group-hover/card:opacity-100 motion-reduce:transition-none md:block"
        />
      )}
    </div>
  )
}
