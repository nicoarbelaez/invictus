type Props = Record<string, string | number>

declare global {
  interface Window {
    umami?: { track: (name: string, props?: Props) => void }
    plausible?: (name: string, options?: { props?: Props }) => void
  }
}

/** No provider is installed: connect one by adding its script; until then this is a no-op. */
export function trackEvent(name: string, props?: Props): void {
  if (typeof window === 'undefined') return
  window.umami?.track(name, props)
  window.plausible?.(name, { props })
}
