'use client'

import { CartSheet } from '@/features/cart/components'
import { NavbarMotion, NavDesktop, NavMobile, type NavCategory } from '@/components/global/nav'

interface NavBarProps {
  categories: NavCategory[]
  siteName: string
  currentPath: string
}

export function NavBar({ categories, siteName, currentPath }: NavBarProps) {
  const props = { categories, siteName, currentPath }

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
