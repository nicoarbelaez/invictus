import * as React from 'react'
import { Play } from 'lucide-react'
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { cldImage, cldPoster, cldSrcSet } from '@/lib/media'
import { cn } from '@/lib/utils'

import { useProductCard } from '@/features/product/context'
import type { ProductImage } from '@/features/product/domain'
import { ProductVideo } from './product-video'

export type { ProductImage }

export type ProductGalleryProps = {
  className?: string
}

/** 4:5 photos on the surface with thumbnails below (DESIGN.md §5, ficha). */
export function ProductGallery({ className }: ProductGalleryProps) {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)
  const { images, video } = useProductCard().selected
  const videoThumb = video ? (cldPoster(video.src) ?? images[0]?.src) : undefined
  const slides = images.length + (video ? 1 : 0)
  // Remounting the carousel on a new image set puts it back on the first one.
  const imagesKey = images.map((image) => image.src).join() + (video?.src ?? '')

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
      <Carousel
        key={imagesKey}
        setApi={setApi}
        opts={{
          loop: true,
          watchDrag: (_, evt) => !(evt.target as Element).closest('[data-no-drag]'),
        }}
        className="group bg-surface"
      >
        <CarouselContent className="ml-0">
          {images.map((image, index) => (
            <CarouselItem key={image.src} className="aspect-4/5 pl-0">
              <img
                src={image.src}
                srcSet={cldSrcSet(image.src)}
                sizes="(min-width: 768px) 58vw, 100vw"
                alt={image.alt}
                loading={index === 0 ? 'eager' : 'lazy'}
                fetchPriority={index === 0 ? 'high' : undefined}
                decoding={index === 0 ? undefined : 'async'}
                className="block size-full object-cover object-center"
              />
            </CarouselItem>
          ))}
          {video && (
            <CarouselItem className="aspect-4/5 pl-0">
              <ProductVideo
                src={video.src}
                cover={images[0]?.src}
                active={current === images.length}
              />
            </CarouselItem>
          )}
        </CarouselContent>

        {slides > 1 && (
          <>
            <CarouselPrevious className="left-3 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none" />
            <CarouselNext className="right-3 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none" />
          </>
        )}
      </Carousel>

      {slides > 1 && (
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
              <img
                src={cldImage(image.src, 160)}
                alt=""
                loading="lazy"
                className="block size-full object-cover"
              />
            </button>
          ))}
          {video && (
            <button
              type="button"
              aria-label="Ver video"
              aria-pressed={current === images.length}
              onClick={() => api?.scrollTo(images.length)}
              className={cn(
                'bg-surface focus-visible:ring-ring/50 relative flex aspect-4/5 w-16 shrink-0 items-center justify-center border outline-none focus-visible:ring-3',
                current === images.length
                  ? 'border-foreground'
                  : 'border-transparent opacity-70 hover:opacity-100'
              )}
            >
              {videoThumb && (
                <img
                  src={cldImage(videoThumb, 160)}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 block size-full object-cover"
                />
              )}
              <span className="absolute inset-0 bg-black/30" />
              <Play aria-hidden="true" className="relative size-5 fill-white text-white" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
