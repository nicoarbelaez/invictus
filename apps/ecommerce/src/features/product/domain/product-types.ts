import type { ProductCategoryInfo } from './product.schema'

/**
 * Type registry: each jewelry type is data. Spec rows, the variant selector label and
 * validation all derive from it, so adding a type is one entry here (plus the Strapi enum).
 */
export const PRODUCT_TYPE_IDS = [
  'anillo',
  'cadena',
  'pulsera_manilla',
  'tobillera',
  'manilla_tejida',
  'topo',
  'candonga',
  'candonga_arete',
  'dije',
  'broche',
  'set_juego',
  'reloj',
  'otro',
] as const

export type ProductType = (typeof PRODUCT_TYPE_IDS)[number]

export const MEASURE_KEYS = [
  'ringSize',
  'innerDiameterMm',
  'lengthCm',
  'diameterMm',
  'widthMm',
  'heightMm',
  'thicknessMm',
  'bailMm',
] as const

export type MeasureKey = (typeof MEASURE_KEYS)[number]

export const ATTRIBUTE_KEYS = [
  'weave',
  'clasp',
  'closure',
  'threadMaterial',
  'threadColor',
  'adjustable',
] as const

export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number]
export type FieldKey = MeasureKey | AttributeKey

interface FieldDefinition {
  label: string
  format: (value: string | number | boolean) => string
}

const number = (v: string | number | boolean) => Number(v).toLocaleString('es-CO')
const unit = (suffix: string) => (v: string | number | boolean) => `${number(v)} ${suffix}`
/** "pico_loro" -> "Pico loro" */
const text = (v: string | number | boolean) => {
  const s = String(v).replaceAll('_', ' ')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const FIELDS: Record<FieldKey, FieldDefinition> = {
  ringSize: { label: 'Talla', format: number },
  innerDiameterMm: { label: 'Diámetro interno', format: unit('mm') },
  lengthCm: { label: 'Largo', format: unit('cm') },
  diameterMm: { label: 'Diámetro', format: unit('mm') },
  widthMm: { label: 'Ancho', format: unit('mm') },
  heightMm: { label: 'Alto', format: unit('mm') },
  thicknessMm: { label: 'Grosor', format: unit('mm') },
  bailMm: { label: 'Argolla', format: unit('mm') },
  weave: { label: 'Tejido', format: text },
  clasp: { label: 'Broche', format: text },
  closure: { label: 'Cierre', format: text },
  threadMaterial: { label: 'Material del hilo', format: text },
  threadColor: { label: 'Color del hilo', format: text },
  adjustable: { label: 'Ajustable', format: (v) => (v ? 'Sí' : 'No') },
}

// Menu and URL categories. Fixed in code: adding one means writing it here.
export const CATEGORIES = [
  { slug: 'anillos', label: 'Anillos', isMain: true, image: '/categories/anillos-800.webp' },
  { slug: 'cadenas', label: 'Cadenas', isMain: true, image: '/categories/cadenas-800.webp' },
  { slug: 'pulseras', label: 'Pulseras', isMain: true, image: '/categories/pulseras-800.webp' },
  { slug: 'aretes', label: 'Aretes', isMain: true, image: '/categories/aretes-800.webp' },
  { slug: 'dijes', label: 'Dijes', isMain: true, image: '/categories/dijes-800.webp' },
  { slug: 'otros', label: 'Otros', isMain: false, image: '/categories/otros-800.webp' },
] as const satisfies readonly ProductCategoryInfo[]

export type CategorySlug = (typeof CATEGORIES)[number]['slug']

export interface ProductTypeDefinition {
  // Labels are stored CMS data (the Strapi `Tipo` values): renaming one needs a data migration.
  label: string
  category: CategorySlug
  /** Spec rows for this type, in display order. */
  fields: readonly FieldKey[]
  /** Measure the customer picks between variants; names the selector. */
  selector?: MeasureKey
  /** URL slug and plural label inside its category; only types that share a category have one. */
  sub?: { slug: string; label: string }
}

const CHAIN_FIELDS = ['lengthCm', 'widthMm', 'thicknessMm', 'weave', 'clasp'] as const

export const PRODUCT_TYPES = {
  anillo: {
    label: 'Anillo',
    category: 'anillos',
    fields: ['ringSize', 'innerDiameterMm', 'widthMm', 'thicknessMm'],
    selector: 'ringSize',
  },
  cadena: { label: 'Cadena', category: 'cadenas', fields: CHAIN_FIELDS, selector: 'lengthCm' },
  pulsera_manilla: {
    label: 'Pulsera',
    category: 'pulseras',
    fields: CHAIN_FIELDS,
    selector: 'lengthCm',
    // Not "Pulseras": the parent already says it (owner: "Pulseras > Pulseras" se ve fatal).
    sub: { slug: 'eslabones', label: 'Eslabones' },
  },
  tobillera: {
    label: 'Tobillera',
    // Anklets and woven bracelets live under Pulseras (owner, 2026-12-19).
    category: 'pulseras',
    fields: CHAIN_FIELDS,
    selector: 'lengthCm',
    sub: { slug: 'tobilleras', label: 'Tobilleras' },
  },
  manilla_tejida: {
    label: 'Manilla tejida',
    category: 'pulseras',
    fields: ['lengthCm', 'widthMm', 'threadMaterial', 'threadColor', 'adjustable'],
    selector: 'lengthCm',
    sub: { slug: 'manillas', label: 'Manillas' },
  },
  topo: {
    label: 'Topos',
    category: 'aretes',
    fields: ['diameterMm', 'closure'],
    selector: 'diameterMm',
    sub: { slug: 'topos', label: 'Topos' },
  },
  candonga: {
    label: 'Candongas',
    category: 'aretes',
    fields: ['diameterMm', 'thicknessMm', 'closure'],
    selector: 'diameterMm',
    sub: { slug: 'candongas', label: 'Candongas' },
  },
  candonga_arete: {
    label: 'Aretes',
    category: 'aretes',
    fields: ['heightMm', 'diameterMm', 'widthMm', 'closure'],
    selector: 'diameterMm',
    sub: { slug: 'colgantes', label: 'Colgantes' },
  },
  dije: {
    label: 'Dije',
    category: 'dijes',
    fields: ['heightMm', 'widthMm', 'bailMm'],
    selector: 'heightMm',
  },
  broche: {
    label: 'Broche',
    // No Broches category any more (owner, 2026-12-19): the CMS type stays and lands in Otros.
    category: 'otros',
    fields: ['clasp', 'heightMm', 'widthMm'],
    selector: 'heightMm',
  },
  set_juego: { label: 'Set', category: 'otros', fields: [] },
  reloj: { label: 'Reloj', category: 'otros', fields: [] },
  otro: { label: 'Otro', category: 'otros', fields: [] },
} satisfies Record<ProductType, ProductTypeDefinition> as Record<ProductType, ProductTypeDefinition>

export function getProductType(type: ProductType | undefined): ProductTypeDefinition {
  return PRODUCT_TYPES[type ?? 'otro']
}

/** The one category of a type; products without a type fall in "otros". */
export function categoryOf(type: ProductType | undefined) {
  const slug = PRODUCT_TYPES[type ?? 'otro'].category
  return CATEGORIES.find((c) => c.slug === slug)!
}

export interface Subtype {
  slug: string
  label: string
  types: ProductType[]
}

/** Subtypes of a category in registry order; empty for single-type categories. */
export function subtypesOf(category: string): Subtype[] {
  const subs: Subtype[] = []
  for (const type of PRODUCT_TYPE_IDS) {
    const { category: cat, sub } = PRODUCT_TYPES[type]
    if (cat !== category || !sub) continue
    const existing = subs.find((s) => s.slug === sub.slug)
    if (existing) existing.types.push(type)
    else subs.push({ ...sub, types: [type] })
  }
  return subs
}
