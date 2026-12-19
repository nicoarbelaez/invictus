export type Theme = 'light' | 'dark'

/** Browser toolbar colour per theme: the page background. */
export const THEME_COLOR: Record<Theme, string> = { light: '#F7F3EC', dark: '#14110F' }

/**
 * Theme for a page load: ?theme=light|dark (this load only) > the stored darkMode preference > dark.
 * The inline script in base-head.astro mirrors this, because it runs before any module can load.
 */
export function resolveInitialTheme({
  query,
  stored,
}: {
  query: string | null
  stored: boolean | undefined
}): Theme {
  if (query === 'light' || query === 'dark') return query
  return stored === false ? 'light' : 'dark'
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
}
