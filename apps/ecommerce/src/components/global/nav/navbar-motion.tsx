'use client'

import * as React from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useNavScroll } from '@/components/global/nav'

const variants = {
  visible: { y: 0 },
  hidden: { y: '-100%' },
}

const BASE_TRANSITION = { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const }
const INSTANT_TRANSITION = { duration: 0 }

interface NavbarMotionProps {
  children: React.ReactNode
  className?: string
}

// Sticky (not fixed) so the static announcement bar above scrolls away and no spacer is needed.
export function NavbarMotion({ children, className }: NavbarMotionProps) {
  const isVisible = useNavScroll()
  const shouldReduceMotion = useReducedMotion()

  // Shared signal so sticky UI (e.g. the product buy card) can follow the header.
  React.useEffect(() => {
    document.documentElement.toggleAttribute('data-nav-hidden', !isVisible)
  }, [isVisible])

  return (
    <motion.header
      initial={false}
      variants={variants}
      animate={isVisible ? 'visible' : 'hidden'}
      transition={shouldReduceMotion ? INSTANT_TRANSITION : BASE_TRANSITION}
      className={cn('bg-background sticky top-0 z-50 border-b', className)}
    >
      {children}
    </motion.header>
  )
}
