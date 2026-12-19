import { BRAND, type BrandAssets } from '@/lib/brand'
import { cn } from '@/lib/utils'

interface NavBrandProps {
  className?: string
  siteName: string
  variant: 'desktop' | 'mobile' | 'drawer'
  /** Resolved at build on the Astro side (seasons); the client never decides by date. */
  imagotipo?: BrandAssets['imagotipo']
}

export function NavBrand({
  className,
  siteName,
  variant,
  imagotipo = BRAND.imagotipo,
}: NavBrandProps) {
  // The sidebar shows the wolf; the header bars keep the wordmark (LCP: eager, high priority).
  const drawer = variant === 'drawer'
  const light = drawer ? imagotipo : { src: BRAND.logo.src, ...BRAND.logo[variant] }
  // Brand rule: dark backgrounds use the `-color-oscuro` file, never a recoloured logo.
  const dark = drawer ? imagotipo.dark : { src: BRAND.logo.dark.src, ...BRAND.logo.dark[variant] }
  return (
    <a
      href="/"
      className={cn('focus-ring flex shrink-0 items-center rounded-sm', className)}
      aria-label={siteName}
    >
      <img
        src={light.src}
        alt={siteName}
        width={light.width}
        height={light.height}
        loading="eager"
        fetchPriority={drawer ? 'auto' : 'high'}
        decoding="async"
        className="dark:hidden"
      />
      {/* Lazy + display:none: browsers skip it until the dark theme shows it. */}
      <img
        src={dark.src}
        alt={siteName}
        width={dark.width}
        height={dark.height}
        loading="lazy"
        decoding="async"
        className="hidden dark:block"
      />
    </a>
  )
}
