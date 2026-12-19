'use client'

import { CartSheet } from '@/features/cart/components'
import type { BrandAssets } from '@/lib/brand'
import { NavbarMotion, NavDesktop, NavMobile, type NavCategory } from '@/components/global/nav'

interface NavBarProps {
  categories: NavCategory[]
  siteName: string
  currentPath: string
  imagotipo?: BrandAssets['imagotipo']
}

export function NavBar({ categories, siteName, currentPath, imagotipo }: NavBarProps) {
  const props = { categories, siteName, currentPath }

  return (
    <>
      <NavbarMotion>
        <NavDesktop className="hidden lg:grid" {...props} />
        <NavMobile className="lg:hidden" {...props} imagotipo={imagotipo} />
      </NavbarMotion>

      <CartSheet />
    </>
  )
}
