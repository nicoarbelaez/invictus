import { BRAND } from '@/lib/brand'
import { cn } from '@/lib/utils'

interface NavBrandProps {
  className?: string
  siteName: string
  variant: 'desktop' | 'mobile' | 'drawer'
}

export function NavBrand({ className, siteName, variant }: NavBrandProps) {
  // The sidebar shows the wolf; the header bars keep the wordmark (LCP: eager, high priority).
  const drawer = variant === 'drawer'
  const { src, width, height } = drawer
    ? BRAND.imagotipo
    : { src: BRAND.logo.src, ...BRAND.logo[variant] }
  return (
    <a
      href="/"
      className={cn('focus-ring flex shrink-0 items-center rounded-sm', className)}
      aria-label={siteName}
    >
      <img
        src={src}
        alt={siteName}
        width={width}
        height={height}
        loading="eager"
        fetchPriority={drawer ? 'auto' : 'high'}
        decoding="async"
      />
    </a>
  )
}
