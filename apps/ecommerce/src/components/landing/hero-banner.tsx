import { useEffect, useRef, useState } from 'react'
import Autoplay from 'embla-carousel-autoplay'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel'
import { cldImage, cldPoster, cldSrcSet, cldVideo } from '@/lib/media'
import type { BannerSlide } from '@/lib/cms/banner-slides'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Decorative muted loop, no controls. Reduced motion: no autoplay, the poster stays. */
function BannerVideo({ src, className }: { src: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    if (!video || !prefersReducedMotion()) return
    video.removeAttribute('autoplay')
    video.pause?.()
  }, [])
  return (
    <video
      ref={ref}
      src={cldVideo(src)}
      poster={cldPoster(src)}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      aria-hidden="true"
      className={className}
    />
  )
}

function Media({ slide, first }: { slide: BannerSlide; first: boolean }) {
  const cover = 'size-full object-cover'
  if (slide.isVideo || slide.mobileIsVideo) {
    // <picture> cannot switch videos, so render a mobile/desktop pair toggled by CSS.
    const mobile = slide.mobileSrc ?? slide.src
    const mobileVideo = slide.mobileSrc ? slide.mobileIsVideo : slide.isVideo
    const asset = (src: string, video: boolean, cls: string) =>
      video ? (
        <BannerVideo src={src} className={`${cover} ${cls}`} />
      ) : (
        <img
          src={cldImage(src, 1600)}
          srcSet={cldSrcSet(src, [800, 1200, 1600, 2400])}
          sizes="100vw"
          alt={slide.alt}
          loading={first ? 'eager' : 'lazy'}
          className={`${cover} ${cls}`}
        />
      )
    return (
      <>
        {asset(mobile, mobileVideo, slide.mobileSrc ? 'md:hidden' : '')}
        {slide.mobileSrc && asset(slide.src, slide.isVideo, 'hidden md:block')}
      </>
    )
  }
  return (
    <picture>
      {slide.mobileSrc && (
        <source
          media="(max-width: 767px)"
          srcSet={cldSrcSet(slide.mobileSrc, [400, 800, 1200]) ?? slide.mobileSrc}
          sizes="100vw"
        />
      )}
      <img
        src={cldImage(slide.src, 1600)}
        srcSet={cldSrcSet(slide.src, [800, 1200, 1600, 2400])}
        sizes="100vw"
        alt={slide.alt}
        width={slide.width}
        height={slide.height}
        loading={first ? 'eager' : 'lazy'}
        fetchPriority={first ? 'high' : undefined}
        className={cover}
      />
    </picture>
  )
}

function Slide({ slide, first }: { slide: BannerSlide; first: boolean }) {
  const hasText = Boolean(slide.title || slide.text || slide.ctaLabel)
  // Image-only slide with a link: the whole picture is the link (no nested links with a CTA).
  const imageLink = !hasText && slide.href ? slide.href : null

  return (
    <div className="bg-surface relative aspect-4/5 max-h-[85svh] w-full overflow-hidden md:aspect-auto md:h-[min(72svh,680px)] md:min-h-[440px]">
      <Media slide={slide} first={first} />
      {imageLink && (
        <a
          href={imageLink}
          {...(slide.openInNewTab && { target: '_blank', rel: 'noopener noreferrer' })}
          aria-label={slide.alt || 'Ver promoción'}
          className="absolute inset-0 outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        />
      )}
      {hasText && (
        <>
          <div
            data-slot="banner-scrim"
            aria-hidden="true"
            className="from-ink/80 via-ink/70 absolute inset-x-0 bottom-0 h-[20rem] max-h-full bg-linear-to-t via-60% to-transparent md:h-[32rem]"
          />
          <div
            data-slot="banner-text"
            className="text-paper absolute inset-x-0 bottom-0 px-4 pb-14 md:p-0"
          >
            <div className="md:mx-auto md:max-w-7xl md:px-6 md:pb-12 lg:pb-14">
              <div className="md:max-w-xl">
                {slide.title && (
                  <h2 className="font-heading line-clamp-2 text-[28px] leading-tight font-medium text-balance md:text-[40px] md:leading-[1.08] lg:text-5xl">
                    {slide.title}
                  </h2>
                )}
                {slide.text && (
                  <p className="mt-3 line-clamp-2 text-[15px] leading-relaxed md:text-base">
                    {slide.text}
                  </p>
                )}
                {slide.href && slide.ctaLabel && (
                  <a
                    href={slide.href}
                    {...(slide.openInNewTab && { target: '_blank', rel: 'noopener' })}
                    className={cn(
                      buttonVariants({ size: 'lg' }),
                      'bg-paper text-ink hover:bg-paper/90 mt-5 md:mt-6'
                    )}
                  >
                    {slide.ctaLabel}
                  </a>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

const arrowClass =
  'size-11 border-0 bg-background/90 text-foreground hover:bg-background dark:bg-background/90 dark:hover:bg-background hidden md:inline-flex pointer-coarse:hidden opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 motion-reduce:transition-none'

function BannerCarousel({ slides }: { slides: BannerSlide[] }) {
  const [api, setApi] = useState<CarouselApi>()
  const [selected, setSelected] = useState(0)
  const [plugins] = useState(() => [
    Autoplay({
      delay: 6000,
      stopOnMouseEnter: true,
      stopOnFocusIn: true,
      stopOnInteraction: false,
      playOnInit: !prefersReducedMotion(),
    }),
  ])

  useEffect(() => {
    if (!api) return
    const onSelect = () => setSelected(api.selectedScrollSnap())
    onSelect()
    api.on('select', onSelect)
    return () => {
      api.off('select', onSelect)
    }
  }, [api])

  return (
    <Carousel
      opts={{ loop: true }}
      plugins={plugins}
      setApi={setApi}
      aria-label="Banners destacados"
      className="group"
    >
      <CarouselContent className="ml-0">
        {slides.map((slide, i) => (
          <CarouselItem
            key={slide.src}
            className="pl-0"
            aria-label={`${i + 1} de ${slides.length}`}
          >
            <Slide slide={slide} first={i === 0} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious aria-label="Banner anterior" className={arrowClass + ' left-6'} />
      <CarouselNext aria-label="Banner siguiente" className={arrowClass + ' right-6'} />
      <div
        role="group"
        aria-label="Controles del carrusel"
        className="absolute inset-x-0 bottom-3 flex items-center justify-center md:bottom-5"
      >
        {slides.map((slide, i) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => api?.scrollTo(i)}
            aria-label={`Ir al banner ${i + 1}`}
            aria-current={i === selected}
            className="focus-ring grid place-items-center rounded-full p-2.5"
          >
            <span
              className={`block h-2 rounded-full shadow-[0_0_0_1px_rgb(0_0_0/0.4),0_1px_4px_rgb(0_0_0/0.35)] transition-[width,background-color] motion-reduce:transition-none ${i === selected ? 'w-5 bg-white' : 'w-2 bg-white/70'}`}
            />
          </button>
        ))}
      </div>
    </Carousel>
  )
}

/** Replaces the hero: 1 slide is static markup, 2+ is a carousel. */
export function HeroBanner({ slides }: { slides: BannerSlide[] }) {
  if (slides.length === 1) return <Slide slide={slides[0]} first />
  return <BannerCarousel slides={slides} />
}
