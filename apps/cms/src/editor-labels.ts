import type { Core } from '@strapi/strapi'

/** [label, help text] per attribute. */
type Labels = Record<string, [label: string, description?: string]>

const ONLY_WITHOUT_VARIANTS = 'Solo si no hay variantes'
const IMAGE_ORDER =
  'La primera es la portada y la segunda se ve al pasar el cursor. Para cambiar el orden, reordénalas en el selector de archivos.'

const PRODUCT: Labels = {
  Tipo: ['Tipo de producto', 'Elígelo primero: define los campos que aparecen'],
  Nombre: ['Nombre'],
  Slug: ['Slug (enlace)', 'Se genera solo; cambiarlo rompe enlaces'],
  Descripcion: ['Descripción'],
  DescripcionCorta: ['Descripción corta', 'Máximo 160 caracteres'],
  Imagenes: ['Imágenes y videos', IMAGE_ORDER],
  Precio: ['Precio', 'Precio antes del descuento, en pesos y sin puntos'],
  Descuento: ['Descuento (%)', 'De 0 a 90. Ejemplo: 25'],
  Stock: ['Unidades disponibles', 'Déjalo vacío si no controlas inventario'],
  Referencia: ['Referencia'],
  Material: ['Material'],
  ColorMetal: ['Color del oro'],
  PesoGramos: ['Peso (g)'],
  Piedra: ['Piedra'],
  TallaAnillo: ['Talla', ONLY_WITHOUT_VARIANTS],
  DiametroInternoMm: ['Diámetro interno (mm)'],
  LargoCm: ['Largo (cm)', ONLY_WITHOUT_VARIANTS],
  DiametroMm: ['Diámetro (mm)', ONLY_WITHOUT_VARIANTS],
  AnchoMm: ['Ancho (mm)'],
  AltoMm: ['Alto (mm)', ONLY_WITHOUT_VARIANTS],
  GrosorMm: ['Grosor (mm)'],
  ArgollaMm: ['Argolla (mm)'],
  Tejido: ['Tejido'],
  Broche: ['Broche'],
  Cierre: ['Cierre'],
  MaterialHilo: ['Material del hilo'],
  ColorHilo: ['Color del hilo'],
  Ajustable: ['Ajustable'],
  VariantesTalla: ['Variantes por talla'],
  VariantesLargo: ['Variantes por largo'],
  VariantesManilla: ['Variantes de la manilla'],
  VariantesDiametro: ['Variantes por diámetro'],
  VariantesAlto: ['Variantes por alto'],
  Opciones: ['Opciones'],
  Certificado: ['Certificado'],
  GarantiaMeses: ['Garantía (meses)'],
  Destacado: ['Destacado'],
  Nuevo: ['Nuevo'],
}

const STONE: Labels = {
  Piedra: ['Piedra'],
  Corte: ['Corte'],
  Color: ['Color'],
  Quilates: ['Quilates'],
  Cantidad: ['Cantidad'],
}

const VARIANT: Labels = {
  Nombre: ['Nombre', 'Opcional: si lo dejas vacío se usa la medida'],
  Referencia: ['Referencia', 'Opcional. No puede repetirse en el mismo producto'],
  Precio: ['Precio de esta opción', 'Antes del descuento. Vacío usa el precio del producto'],
  Stock: ['Unidades disponibles', 'Déjalo vacío si no controlas inventario'],
  Activa: ['Activa'],
  PesoGramos: ['Peso (g)'],
  ColorMetal: ['Color del oro'],
  Imagenes: ['Imágenes de esta variante', IMAGE_ORDER],
  Talla: ['Talla'],
  DiametroInternoMm: ['Diámetro interno (mm)'],
  LargoCm: ['Largo (cm)'],
  ColorHilo: ['Color del hilo'],
  DiametroMm: ['Diámetro (mm)'],
  AltoMm: ['Alto (mm)'],
  AnchoMm: ['Ancho (mm)'],
}

const OPTION: Labels = {
  ...VARIANT,
  Nombre: ['Nombre', 'Obligatorio: es lo que elige el cliente'],
}

/** Component uid -> labels and the field that titles each row. */
const COMPONENTS: Record<string, { labels: Labels; mainField: string }> = {
  'catalogo.piedra': { labels: STONE, mainField: 'Piedra' },
  'catalogo.variante-talla': { labels: VARIANT, mainField: 'Talla' },
  'catalogo.variante-largo': { labels: VARIANT, mainField: 'LargoCm' },
  'catalogo.variante-manilla': { labels: VARIANT, mainField: 'LargoCm' },
  'catalogo.variante-diametro': { labels: VARIANT, mainField: 'DiametroMm' },
  'catalogo.variante-alto': { labels: VARIANT, mainField: 'AltoMm' },
  'catalogo.variante-opcion': { labels: OPTION, mainField: 'Nombre' },
}

/** Rewrites only the label/description of each known field, keeping the rest of the config. */
async function relabel(
  service: any,
  model: unknown,
  labels: Labels,
  mainField?: string
): Promise<void> {
  const { settings, metadatas, layouts } = await service.findConfiguration(model)

  for (const [name, [label, description = '']] of Object.entries(labels)) {
    const metadata = metadatas[name]
    if (!metadata) continue
    Object.assign(metadata.edit, { label, description })
    metadata.list.label = label
  }

  await service.updateConfiguration(model, {
    settings: mainField ? { ...settings, mainField } : settings,
    metadatas,
    layouts,
  })
}

/** Spanish labels for the Content Manager, so editors never see attribute names. */
export async function applyEditorLabels(strapi: Core.Strapi): Promise<void> {
  const contentManager = strapi.plugin('content-manager')
  const contentTypes = contentManager.service('content-types')
  const components = contentManager.service('components')

  await relabel(contentTypes, contentTypes.findContentType('api::producto.producto'), PRODUCT)

  for (const [uid, { labels, mainField }] of Object.entries(COMPONENTS)) {
    await relabel(components, components.findComponent(uid), labels, mainField)
  }
}
