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

export interface ProductTypeDefinition {
  label: string
  /** Spec rows for this type, in display order. */
  fields: readonly FieldKey[]
  /** Measure the customer picks between variants; names the selector. */
  selector?: MeasureKey
}

const CHAIN_FIELDS = ['lengthCm', 'widthMm', 'thicknessMm', 'weave', 'clasp'] as const

export const PRODUCT_TYPES = {
  anillo: {
    label: 'Anillo',
    fields: ['ringSize', 'innerDiameterMm', 'widthMm', 'thicknessMm'],
    selector: 'ringSize',
  },
  cadena: { label: 'Cadena', fields: CHAIN_FIELDS, selector: 'lengthCm' },
  pulsera_manilla: { label: 'Pulsera', fields: CHAIN_FIELDS, selector: 'lengthCm' },
  tobillera: { label: 'Tobillera', fields: CHAIN_FIELDS, selector: 'lengthCm' },
  manilla_tejida: {
    label: 'Manilla tejida',
    fields: ['lengthCm', 'widthMm', 'threadMaterial', 'threadColor', 'adjustable'],
    selector: 'lengthCm',
  },
  topo: { label: 'Topos', fields: ['diameterMm', 'closure'], selector: 'diameterMm' },
  candonga: {
    label: 'Candongas',
    fields: ['diameterMm', 'thicknessMm', 'closure'],
    selector: 'diameterMm',
  },
  candonga_arete: {
    label: 'Aretes',
    fields: ['heightMm', 'diameterMm', 'widthMm', 'closure'],
    selector: 'diameterMm',
  },
  dije: { label: 'Dije', fields: ['heightMm', 'widthMm', 'bailMm'], selector: 'heightMm' },
  broche: { label: 'Broche', fields: ['clasp', 'heightMm', 'widthMm'], selector: 'heightMm' },
  set_juego: { label: 'Set', fields: [] },
  reloj: { label: 'Reloj', fields: [] },
  otro: { label: 'Otro', fields: [] },
} satisfies Record<ProductType, ProductTypeDefinition>

export function getProductType(type: ProductType | undefined): ProductTypeDefinition {
  return PRODUCT_TYPES[type ?? 'otro']
}
