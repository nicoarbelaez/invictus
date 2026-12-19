import { useStore } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createStore } from 'zustand/vanilla'
import { PREFERENCES, type PreferenceId } from '../domain/preferences'

export const PREFERENCES_KEY = 'invictus-preferences'

interface PreferencesState {
  /** Only values that differ from the registry default. */
  values: Partial<Record<PreferenceId, boolean>>
  set: (id: PreferenceId, value: boolean) => void
}

const defaultOf = (id: PreferenceId) => PREFERENCES.find((p) => p.id === id)!.defaultValue

/** Vanilla store: plain scripts use the helpers below, React uses `usePreference`. */
export const preferencesStore = createStore<PreferencesState>()(
  persist(
    (set) => ({
      values: {},
      set: (id, value) =>
        set(({ values }) => {
          const { [id]: _drop, ...rest } = values
          return { values: value === defaultOf(id) ? rest : { ...rest, [id]: value } }
        }),
    }),
    {
      name: PREFERENCES_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ values }) => ({ values }),
    }
  )
)

const read = (id: PreferenceId) => preferencesStore.getState().values[id] ?? defaultOf(id)

export const getPreference = read
export const setPreference = (id: PreferenceId, value: boolean) =>
  preferencesStore.getState().set(id, value)

export function subscribePreference(id: PreferenceId, cb: (value: boolean) => void) {
  return preferencesStore.subscribe((state, prev) => {
    const next = state.values[id] ?? defaultOf(id)
    if (next !== (prev.values[id] ?? defaultOf(id))) cb(next)
  })
}

export const usePreference = (id: PreferenceId) =>
  useStore(preferencesStore, (state) => state.values[id] ?? defaultOf(id))

// Another tab changed a preference: rehydrate so every subscriber follows.
if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key === PREFERENCES_KEY) void preferencesStore.persist.rehydrate()
  })
