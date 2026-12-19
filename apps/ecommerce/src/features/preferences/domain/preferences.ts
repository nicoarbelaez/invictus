/** Resolved at build time and passed in, so the browser bundle never carries the season registry. */
export interface PreferenceContext {
  effects: readonly string[]
}

export interface PreferenceDefinition {
  id: string
  label: string
  description: string
  defaultValue: boolean
  isAvailable(ctx: PreferenceContext): boolean
}

/** One entry per preference: add one here and the dialog, store and hooks pick it up. */
export const PREFERENCES = [
  {
    id: 'darkMode',
    label: 'Modo oscuro',
    description: 'Fondo negro cálido con detalles en oro. Desactívalo para ver el sitio en claro.',
    defaultValue: true,
    isAvailable: () => true,
  },
  {
    id: 'snow',
    label: 'Nieve',
    description: 'Copos que caen y se posan sobre la página durante la temporada navideña.',
    defaultValue: true,
    isAvailable: ({ effects }) => effects.includes('snow'),
  },
] as const satisfies readonly PreferenceDefinition[]

export type PreferenceId = (typeof PREFERENCES)[number]['id']

export const availablePreferences = (ctx: PreferenceContext): PreferenceDefinition[] =>
  PREFERENCES.filter((p) => p.isAvailable(ctx))
