import { BRAND } from '@/lib/brand'
import { cn } from '@/lib/utils'

interface NavBrandProps {
  className?: string
  siteName: string
  variant: 'desktop' | 'mobile'
}

export function NavBrand({ className, siteName, variant }: NavBrandProps) {
  const { width, height } = BRAND.logo[variant]
  return (
    <a
      href="/"
      className={cn(
        'focus-visible:ring-ring flex shrink-0 items-center rounded-sm outline-none focus-visible:ring-2',
        className
      )}
      aria-label={siteName}
    >
      <img
        src={BRAND.logo.src}
        alt={siteName}
        width={width}
        height={height}
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />
    </a>
  )
}
