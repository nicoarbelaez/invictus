'use client'

import { CartSheet } from '@/features/cart/components'
import { NavbarMotion, NavDesktop, NavMobile, type NavCategory } from '@/components/global/nav'

interface NavBarProps {
  categories: NavCategory[]
  siteName: string
  logoUrl: string
  currentPath: string
}

export function NavBar({ categories, siteName, logoUrl, currentPath }: NavBarProps) {
  const props = { categories, siteName, logoUrl, currentPath }

  return (
    <>
      <NavbarMotion>
        <NavDesktop className="hidden lg:flex" {...props} />
        <NavMobile className="lg:hidden" {...props} />
      </NavbarMotion>

      <CartSheet />
    </>
  )
}
