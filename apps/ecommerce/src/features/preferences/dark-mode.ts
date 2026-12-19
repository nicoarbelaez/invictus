import { applyTheme, resolveInitialTheme } from '@/lib/theme'
import { getPreference, preferencesStore, subscribePreference } from './store/preferences.store'

// Loaded once by the layout: the darkMode preference drives the .dark class and the toolbar colour.
subscribePreference('darkMode', (dark) => applyTheme(dark ? 'dark' : 'light'))

// Back/forward cache restores the old page: re-read the store (?theme= still wins). The store
// follows other tabs by itself (see its storage listener), so toggling there reaches this page too.
window.addEventListener('pageshow', async (event) => {
  if (!event.persisted) return
  await preferencesStore.persist.rehydrate()
  applyTheme(
    resolveInitialTheme({
      query: new URLSearchParams(location.search).get('theme'),
      stored: getPreference('darkMode') ? undefined : false,
    })
  )
})
