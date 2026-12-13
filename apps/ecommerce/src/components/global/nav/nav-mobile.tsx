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
}

export function NavMobile({ categories, siteName, currentPath, className }: NavMobileProps) {
  return (
    <div className={cn('grid h-16 grid-cols-[1fr_auto_1fr] items-center px-2', className)}>
      <div className="flex items-center">
        <MobileMenuDrawer categories={categories} siteName={siteName} currentPath={currentPath} />
        <NavSearch />
      </div>

      <NavBrand siteName={siteName} variant="mobile" />

      <NavActions cartOnly className="justify-self-end" />
    </div>
  )
}
