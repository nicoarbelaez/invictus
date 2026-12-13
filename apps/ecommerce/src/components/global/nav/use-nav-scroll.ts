'use client'

import { useEffect, useState } from 'react'

const SCROLL_TOP_OFFSET = 10
const SCROLL_HIDE_THRESHOLD = 120

/** Hide the header when scrolling down, show it when scrolling up or near the top. */
export function useNavScroll() {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    let previous = window.scrollY
    let frame = 0

    const update = () => {
      frame = 0
      const current = window.scrollY
      const shouldBeVisible =
        current <= SCROLL_TOP_OFFSET || current < previous || current < SCROLL_HIDE_THRESHOLD
      previous = current
      setIsVisible(shouldBeVisible)
    }

    // One read per frame; passive so scrolling never waits on this listener.
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  return isVisible
}
