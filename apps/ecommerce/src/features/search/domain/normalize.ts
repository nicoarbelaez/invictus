/** Lowercase and strip accents, so "Añillo" and "anillo" compare equal ("ñ" survives as "n"). */
export function fold(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

/** Words of a folded text, split on anything that is not a letter or digit. */
export function words(text: string): string[] {
  return fold(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
}

/**
 * Built-in words shoppers use for the names in the catalog; CMS synonyms are merged over them.
 * Keys and values are folded.
 * The canonical word is added to the query, so "argolla" also finds "anillo".
 */
export const DEFAULT_SYNONYMS: Record<string, string> = {
  argolla: 'anillo',
  argollas: 'anillos',
  aro: 'anillo',
  aros: 'anillos',
  alianza: 'anillo',
  alianzas: 'anillos',
  sortija: 'anillo',
  sortijas: 'anillos',
  collar: 'cadena',
  collares: 'cadenas',
  pendiente: 'dije',
  pendientes: 'dijes',
  colgante: 'dije',
  colgantes: 'dijes',
  manilla: 'pulsera',
  manillas: 'pulseras',
  brazalete: 'pulsera',
  brazaletes: 'pulseras',
  zarcillo: 'arete',
  zarcillos: 'aretes',
  topo: 'arete',
  topos: 'aretes',
  reloj: 'relojes',
}

/** Query terms with each synonym followed by its canonical word. */
export function expandQuery(
  query: string,
  synonyms: Record<string, string> = DEFAULT_SYNONYMS
): string {
  return words(query)
    .flatMap((word) => (synonyms[word] ? [word, synonyms[word]] : [word]))
    .join(' ')
}
