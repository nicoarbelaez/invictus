import { useSyncExternalStore } from 'react'

const noop = () => () => {}

/** False on the server and during hydration, true afterwards: gate localStorage-backed UI with it. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  )
}
