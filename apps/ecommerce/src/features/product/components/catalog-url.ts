import {
  EMPTY_FILTERS,
  PRICE_RANGES,
  type CatalogFilters,
  type GoldColor,
  type SortKey,
} from './catalog'

const COLOR_TO_PARAM: Record<GoldColor, string> = {
  yellow: 'amarillo',
  white: 'blanco',
  rose: 'rosa',
}
const SORT_TO_PARAM: Record<SortKey, string> = {
  relevance: 'relevancia',
  'price-asc': 'precio-asc',
  'price-desc': 'precio-desc',
  newest: 'novedades',
}

const find = <K extends string>(map: Record<K, string>, param: string) =>
  (Object.keys(map) as K[]).find((k) => map[k] === param)

/** Parse filters from a query string. The URL is untrusted: unknown values are dropped. */
export function filtersFromSearch(search: string): CatalogFilters {
  const params = new URLSearchParams(search)
  // `color` may repeat (?color=rosa&color=blanco) or be a comma list (?color=rosa,blanco).
  const colors = params
    .getAll('color')
    .flatMap((v) => v.split(','))
    .map((v) => find(COLOR_TO_PARAM, v.trim()))
    .filter((c): c is GoldColor => !!c)
  const price = PRICE_RANGES.find((r) => r.value === params.get('precio'))?.value ?? null
  const sort = find(SORT_TO_PARAM, params.get('orden') ?? '') ?? EMPTY_FILTERS.sort
  return { colors: [...new Set(colors)], price, sort }
}

/** Return `search` with the filter params replaced; defaults are omitted, other params (e.g. `q`) are kept. */
export function searchWithFilters(search: string, filters: CatalogFilters): string {
  const params = new URLSearchParams(search)
  params.delete('color')
  params.delete('precio')
  params.delete('orden')
  if (filters.colors.length)
    params.set('color', filters.colors.map((c) => COLOR_TO_PARAM[c]).join(','))
  if (filters.price) params.set('precio', filters.price)
  if (filters.sort !== EMPTY_FILTERS.sort) params.set('orden', SORT_TO_PARAM[filters.sort])
  const out = params.toString().replace(/%2C/g, ',')
  return out ? `?${out}` : ''
}
