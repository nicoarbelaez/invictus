// Pure module (no imports): also runs under `node --test`.

type Row = Record<string, unknown>

const centimeters = ['LargoCm', (n: number) => `${n} cm`] as const
const millimeters = (field: string) => [field, (n: number) => `${n} mm`] as const
const ringSize = ['Talla', (n: number) => `Talla ${n}`] as const

/** Per Tipo: the only variant list it reads, and how an empty Nombre is derived. */
const VARIANT_LISTS: Record<string, [list: string, measure?: readonly [string, (n: number) => string]]> = {
  Anillo: ['VariantesTalla', ringSize],
  Cadena: ['VariantesLargo', centimeters],
  Pulsera: ['VariantesLargo', centimeters],
  Tobillera: ['VariantesLargo', centimeters],
  'Manilla tejida': ['VariantesManilla', centimeters],
  Topos: ['VariantesDiametro', millimeters('DiametroMm')],
  Candongas: ['VariantesDiametro', millimeters('DiametroMm')],
  Aretes: ['VariantesDiametro', millimeters('DiametroMm')],
  Dije: ['VariantesAlto', millimeters('AltoMm')],
  Broche: ['VariantesAlto', millimeters('AltoMm')],
  Set: ['Opciones'],
  Reloj: ['Opciones'],
  Otro: ['Opciones'],
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

const slug = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// Biginteger values may arrive as strings; empty means "not set".
const belowOne = (price: unknown) => price != null && price !== '' && Number(price) < 1

/** Message for the first price below 1: the product's, then the current Tipo's variants. */
export function findPriceError(tipo: string, data: Row): string | undefined {
  if (belowOne(data.Precio)) return 'El precio del producto debe ser mayor que 0.'

  const [list] = VARIANT_LISTS[tipo] ?? []
  const rows = data[list]
  if (!Array.isArray(rows)) return

  const index = (rows as Row[]).findIndex((row) => belowOne(row.Precio))
  if (index >= 0) {
    return `El precio de la variante ${index + 1} debe ser mayor que 0. Déjalo vacío para usar el precio del producto.`
  }
}

/** First repeated variant id in the list of the current Tipo. Stale hidden lists are ignored. */
export function findRepeatedVariantId(tipo: string, data: Row): string | undefined {
  const [list, measure] = VARIANT_LISTS[tipo] ?? []
  const rows = data[list]
  if (!Array.isArray(rows)) return

  const seen = new Set<string>()
  for (const row of rows as Row[]) {
    const value = measure ? Number(row[measure[0]]) : 0
    const id =
      text(row.Referencia) || slug(text(row.Nombre) || (value > 0 ? measure[1](value) : ''))
    // No id: the row carries no data to compare (e.g. only a component id).
    if (!id) continue
    if (seen.has(id)) return id
    seen.add(id)
  }
}
