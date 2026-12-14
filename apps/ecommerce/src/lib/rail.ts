/**
 * Arrow buttons for a native scroll-snap rail: page by `step` of its width, switch each arrow off
 * at its end, and bring a focused child into view (browsers skip half-visible ones). Smooth or
 * instant scrolling comes from the rail's CSS (`scroll-smooth motion-reduce:scroll-auto`).
 */
export function bindRail(
  rail: HTMLElement,
  prev: HTMLButtonElement,
  next: HTMLButtonElement,
  step = 0.8
) {
  // A rail without focusable children (data-scroll-focus) is a tab stop only while it scrolls (axe
  // scrollable-region-focusable); a fixed layout (testimonials on desktop) is not.
  const scrollFocus = rail.hasAttribute('data-scroll-focus')
  const update = () => {
    prev.disabled = rail.scrollLeft <= 1
    next.disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1
    if (scrollFocus) {
      if (rail.scrollWidth > rail.clientWidth + 1) rail.tabIndex = 0
      else rail.removeAttribute('tabindex')
    }
  }
  const page = (dir: number) => rail.scrollBy({ left: dir * rail.clientWidth * step })
  prev.addEventListener('click', () => page(-1))
  next.addEventListener('click', () => page(1))
  rail.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update, { passive: true })
  rail.addEventListener('focusin', (e) => {
    if (e.target !== rail)
      (e.target as HTMLElement)
        .closest('li')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })
  update()
}
