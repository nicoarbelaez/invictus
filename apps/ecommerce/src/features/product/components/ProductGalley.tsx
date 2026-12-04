import * as React from 'react'
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

import { useProductCard } from '@/features/product/context'
import type { ProductImage } from '@/features/product/domain'

export type { ProductImage }

export type ProductGalleryProps = {
  className?: string
}

/** 4:5 photos on the surface with thumbnails below (DESIGN.md §5, ficha). */
export function ProductGallery({ className }: ProductGalleryProps) {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)
  const { images } = useProductCard().selected
  // Remounting the carousel on a new image set puts it back on the first one.
  const imagesKey = images.map((image) => image.src).join()

  React.useEffect(() => {
    if (!api) return
    const onSelect = () => setCurrent(api.selectedScrollSnap())
    onSelect()
    api.on('select', onSelect)
    api.on('reInit', onSelect)
    return () => {
      api.off('select', onSelect)
      api.off('reInit', onSelect)
    }
  }, [api])

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <Carousel key={imagesKey} setApi={setApi} opts={{ loop: true }} className="group bg-surface">
        <CarouselContent className="ml-0">
          {images.map((image, index) => (
            <CarouselItem key={image.src} className="aspect-4/5 pl-0">
              <img
                src={image.src}
                alt={image.alt}
                loading={index === 0 ? 'eager' : 'lazy'}
                className="block size-full object-cover object-center"
              />
            </CarouselItem>
          ))}
        </CarouselContent>

        {images.length > 1 && (
          <>
            <CarouselPrevious className="left-3 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none" />
            <CarouselNext className="right-3 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none" />
          </>
        )}
      </Carousel>

      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              aria-label={`Ver imagen ${index + 1} de ${images.length}`}
              aria-pressed={current === index}
              onClick={() => api?.scrollTo(index)}
              className={cn(
                'bg-surface focus-visible:ring-ring/50 aspect-4/5 w-16 shrink-0 overflow-hidden border outline-none focus-visible:ring-3',
                current === index
                  ? 'border-foreground'
                  : 'border-transparent opacity-70 hover:opacity-100'
              )}
            >
              <img src={image.src} alt="" loading="lazy" className="block size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
