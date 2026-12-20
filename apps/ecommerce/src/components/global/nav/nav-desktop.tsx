'use client'

import * as React from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import {
  ABOUT_HREF,
  CATALOG_HREF,
  NavActions,
  NavBrand,
  NavSearch,
  SERVICES,
  isJewelryPath,
  isServicePath,
  type NavCategory,
} from '@/components/global/nav'

export const navLinkClass =
  'text-foreground/80 hover:text-foreground aria-[current=page]:text-foreground link-underline rounded-sm text-sm font-medium transition-colors focus-ring hover:underline focus-visible:underline aria-[current=page]:underline'

// shortcut: Button size="icon" is 32px; header icons need a 40px target. Move to a cva size if reused.
export const iconButtonClass = 'size-10'

// Text-link look for the menu triggers (no pill background); gold underline marks the open or current section.
const triggerClass = cn(
  navLinkClass,
  'h-10 bg-transparent px-3 hover:bg-transparent focus:bg-transparent data-open:bg-transparent data-open:hover:bg-transparent data-open:focus:bg-transparent data-popup-open:bg-transparent data-popup-open:hover:bg-transparent data-[state=open]:text-foreground data-[state=open]:underline data-[current=true]:text-foreground data-[current=true]:underline [&>svg]:transition-transform data-[state=open]:[&>svg]:rotate-180'
)

// Compact card under its trigger (shadcn viewport=false); ivory instead of the white popover.
const panelClass =
  'p-0 group-data-[viewport=false]/navigation-menu:mt-3 group-data-[viewport=false]/navigation-menu:bg-background'

const panelInnerClass = 'p-6'
const panelLabelClass = 'text-muted-foreground text-xs'

interface NavDesktopProps {
  categories: NavCategory[]
  siteName: string
  currentPath: string
  className?: string
}

export function NavDesktop({ categories, siteName, currentPath, className }: NavDesktopProps) {
  return (
    <div
      className={cn(
        'mx-auto grid h-18 w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-6',
        className
      )}
    >
      {/* Menu on the left, logo centred, actions on the right (logo size unchanged). */}
      <NavigationMenu
        viewport={false}
        aria-label="Menú principal"
        className="-ml-3 justify-self-start"
      >
        <NavigationMenuList className="gap-2">
          <NavigationMenuItem>
            <NavigationMenuTrigger
              className={triggerClass}
              data-current={isJewelryPath(currentPath)}
            >
              Joyas
            </NavigationMenuTrigger>
            <NavigationMenuContent className={panelClass}>
              <JewelryPanel categories={categories} currentPath={currentPath} />
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuTrigger
              className={triggerClass}
              data-current={isServicePath(currentPath)}
            >
              Servicios
            </NavigationMenuTrigger>
            <NavigationMenuContent className={panelClass}>
              <div className={panelInnerClass}>
                <p className={panelLabelClass}>Servicios</p>
                <ul className="mt-3 w-72 space-y-4">
                  {SERVICES.map((service) => (
                    <li key={service.href}>
                      <NavigationMenuLink
                        asChild
                        className="group/service block rounded-sm p-0 hover:bg-transparent focus:bg-transparent"
                      >
                        <a
                          href={service.href}
                          aria-current={currentPath === service.href ? 'page' : undefined}
                        >
                          <span className="type-label-sm link-underline flex items-center gap-2 group-hover/service:underline">
                            {service.label}
                            <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden />
                          </span>
                          <span className="text-muted-foreground mt-1 block text-sm">
                            {service.description}
                          </span>
                        </a>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink
              asChild
              className={cn(navLinkClass, 'h-10 px-3 hover:bg-transparent focus:bg-transparent')}
            >
              <a href={ABOUT_HREF} aria-current={currentPath === ABOUT_HREF ? 'page' : undefined}>
                Sobre nosotros
              </a>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      <NavBrand siteName={siteName} variant="desktop" className="justify-self-center" />

      <div className="-mr-2 flex items-center gap-1 justify-self-end">
        <NavSearch shortcut />
        <NavActions />
      </div>
    </div>
  )
}

const to400 = (src: string) => src.replace('-800.', '-400.')

/** Category names in two columns plus one photo that follows the hovered name: airy, one image in view. */
function JewelryPanel({
  categories,
  currentPath,
}: {
  categories: NavCategory[]
  currentPath: string
}) {
  const [active, setActive] = React.useState(0)
  const preview = categories[active]

  return (
    <div className={cn(panelInnerClass, 'grid grid-cols-[auto_auto] gap-10')}>
      <div>
        <p className={panelLabelClass}>Categorías</p>
        <ul className="mt-3 grid w-max grid-flow-col grid-rows-3 gap-x-10 gap-y-1">
          {categories.map((category, i) => (
            <li key={category.href}>
              <NavigationMenuLink
                asChild
                className="type-label-sm link-underline aria-[current=page]:text-foreground text-foreground/80 hover:text-foreground block rounded-sm px-0 py-0.5 hover:bg-transparent hover:underline focus:bg-transparent aria-[current=page]:underline"
              >
                <a
                  href={category.href}
                  aria-current={currentPath === category.href ? 'page' : undefined}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  {category.label}
                </a>
              </NavigationMenuLink>
              {category.children && category.children.length > 0 && (
                <ul className="mt-0.5 flex gap-x-3">
                  {category.children.map((child) => (
                    <li key={child.href}>
                      <NavigationMenuLink
                        asChild
                        className="text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground rounded-sm px-0 py-0 text-sm hover:bg-transparent hover:underline focus:bg-transparent aria-[current=page]:underline"
                      >
                        <a
                          href={child.href}
                          aria-current={currentPath === child.href ? 'page' : undefined}
                          onPointerEnter={() => setActive(i)}
                          onFocus={() => setActive(i)}
                        >
                          {child.label}
                        </a>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <NavigationMenuLink
          asChild
          className="link-underline mt-5 inline-flex items-center gap-2 rounded-sm px-0 text-sm font-medium underline hover:bg-transparent focus:bg-transparent"
        >
          <a href={CATALOG_HREF}>
            Ver todas las joyas
            <ArrowRight className="size-4" strokeWidth={1.5} aria-hidden />
          </a>
        </NavigationMenuLink>
      </div>

      {preview?.image && (
        <figure className="w-40" aria-hidden>
          <div className="bg-surface relative aspect-4/5 overflow-hidden">
            {categories.map(
              (category, i) =>
                category.image && (
                  <img
                    key={category.href}
                    src={to400(category.image)}
                    srcSet={`${to400(category.image)} 400w, ${category.image} 800w`}
                    sizes="160px"
                    alt=""
                    width={400}
                    height={500}
                    decoding="async"
                    className={cn(
                      'absolute inset-0 size-full object-cover transition-opacity duration-200',
                      i === active ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                )
            )}
          </div>
          <figcaption className="text-muted-foreground mt-3 text-xs">{preview.label}</figcaption>
        </figure>
      )}
    </div>
  )
}
