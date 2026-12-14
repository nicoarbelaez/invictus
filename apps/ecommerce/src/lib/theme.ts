export type Theme = 'light' | 'dark'

/** Also read by the inline script in base-head.astro, which runs before this module can load. */
export const THEME_STORAGE_KEY = 'invictus-theme'

/** Browser toolbar colour per theme: the page background. */
const THEME_COLOR: Record<Theme, string> = { light: '#F7F3EC', dark: '#14110F' }

export function currentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
}

/** Light is the default, so only a dark choice is stored. Storage can be blocked: the theme still applies. */
export function saveTheme(theme: Theme) {
  try {
    if (theme === 'dark') localStorage.setItem(THEME_STORAGE_KEY, theme)
    else localStorage.removeItem(THEME_STORAGE_KEY)
  } catch {
    // Site data blocked: keep the theme for this page only.
  }
}
