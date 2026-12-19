import type { BrandAssets } from '@/lib/brand'
import { cn } from '@/lib/utils'
import {
  MobileMenuDrawer,
  NavActions,
  NavBrand,
  NavSearch,
  type NavCategory,
} from '@/components/global/nav'

interface NavMobileProps {
  categories: NavCategory[]
  siteName: string
  currentPath: string
  className?: string
  imagotipo?: BrandAssets['imagotipo']
}

export function NavMobile({
  categories,
  siteName,
  currentPath,
  className,
  imagotipo,
}: NavMobileProps) {
  return (
    <div className={cn('grid h-16 grid-cols-[1fr_auto_1fr] items-center px-2', className)}>
      <div className="flex items-center">
        <MobileMenuDrawer
          categories={categories}
          siteName={siteName}
          currentPath={currentPath}
          imagotipo={imagotipo}
        />
        <NavSearch />
      </div>

      <NavBrand siteName={siteName} variant="mobile" />

      <NavActions cartOnly className="justify-self-end" />
    </div>
  )
}
