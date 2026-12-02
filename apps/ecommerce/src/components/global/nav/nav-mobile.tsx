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
  logoUrl: string
  currentPath: string
  className?: string
}

export function NavMobile({
  categories,
  siteName,
  logoUrl,
  currentPath,
  className,
}: NavMobileProps) {
  return (
    <div className={cn('grid h-16 grid-cols-[1fr_auto_1fr] items-center px-2', className)}>
      <div className="flex items-center">
        <MobileMenuDrawer
          categories={categories}
          siteName={siteName}
          logoUrl={logoUrl}
          currentPath={currentPath}
        />
        <NavSearch />
      </div>

      <NavBrand className="h-10" siteName={siteName} logoUrl={logoUrl} />

      <NavActions cartOnly className="justify-self-end" />
    </div>
  )
}
