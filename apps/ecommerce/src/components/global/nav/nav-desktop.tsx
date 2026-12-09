import { cn } from '@/lib/utils'
import { NavActions, NavBrand, NavSearch } from '@/components/global/nav'

export interface NavCategory {
  label: string
  href: string
  /** Secondary categories stay out of the desktop bar (reachable via "Ver todo"). */
  secondary?: boolean
}

/** Page owned by the home unit (DESIGN.md §5 "Compramos tu oro"). */
export const GOLD_BUYING_HREF = '/compramos-tu-oro'

/** Full catalog page, built at build time. */
export const CATALOG_HREF = '/catalogo'

export const navLinkClass =
  'text-foreground/80 hover:text-foreground aria-[current=page]:text-foreground decoration-gold rounded-sm text-sm font-medium underline-offset-[6px] transition-colors outline-none hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:underline'

// shortcut: Button size="icon" is 32px; header icons need a 40px target. Move to a cva size if reused.
export const iconButtonClass = 'size-10'

interface NavDesktopProps {
  categories: NavCategory[]
  siteName: string
  logoUrl: string
  currentPath: string
  className?: string
}

export function NavDesktop({
  categories,
  siteName,
  logoUrl,
  currentPath,
  className,
}: NavDesktopProps) {
  return (
    <div className={cn('mx-auto h-18 w-full max-w-7xl items-center gap-10 px-6', className)}>
      <NavBrand className="h-11" siteName={siteName} logoUrl={logoUrl} />

      <nav aria-label="Categorías" className="flex-1">
        <ul className="flex items-center gap-7">
          {[
            ...categories.filter((c) => !c.secondary),
            { label: 'Ver todo', href: CATALOG_HREF },
          ].map((category) => (
            <li key={category.href}>
              <a
                href={category.href}
                aria-current={currentPath === category.href ? 'page' : undefined}
                className={navLinkClass}
              >
                {category.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <a
        href={GOLD_BUYING_HREF}
        aria-current={currentPath === GOLD_BUYING_HREF ? 'page' : undefined}
        className={navLinkClass}
      >
        Compramos tu oro
      </a>

      <div className="-mr-2 flex items-center gap-1">
        <NavSearch />
        <NavActions />
      </div>
    </div>
  )
}
