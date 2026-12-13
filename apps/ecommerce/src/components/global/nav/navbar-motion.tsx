'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { useNavScroll } from '@/components/global/nav'

interface NavbarMotionProps {
  children: React.ReactNode
  className?: string
}

// Sticky (not fixed) so the static announcement bar above scrolls away and no spacer is needed.
// CSS transition instead of framer-motion: same easing, no animation library in the shared bundle.
export function NavbarMotion({ children, className }: NavbarMotionProps) {
  const isVisible = useNavScroll()

  // Shared signal so sticky UI (e.g. the product buy card) can follow the header.
  React.useEffect(() => {
    document.documentElement.toggleAttribute('data-nav-hidden', !isVisible)
  }, [isVisible])

  return (
    <header
      data-visible={isVisible}
      className={cn(
        'bg-background sticky top-0 z-50 border-b transition-transform duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] data-[visible=false]:-translate-y-full motion-reduce:transition-none',
        className
      )}
    >
      {children}
    </header>
  )
}
