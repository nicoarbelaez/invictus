export interface SizeGuide {
  title: string
  description?: string
  image?: { src: string; alt: string }
  table?: { columns: string[]; rows: string[][] }
  notes?: string[]
}

/**
 * PLACEHOLDER CONTENT: replace with CMS-managed guides later (image upload, table, notes).
 * Keyed by category slug; a category without an entry shows no guide.
 */
export const SIZE_GUIDES: Record<string, SizeGuide> = {
  anillos: {
    title: 'Guía de tallas de anillos',
    description: 'Mide el diámetro interior de un anillo que ya te quede bien y busca tu talla.',
    image: { src: '/mock/size-guide-anillos.svg', alt: 'Cómo medir el diámetro de un anillo' },
    table: {
      columns: ['Talla CO', 'Talla US', 'Talla EU', 'Diámetro (mm)'],
      rows: [
        ['6', '6', '52', '16,5'],
        ['7', '7', '54', '17,3'],
        ['8', '8', '57', '18,2'],
        ['9', '9', '59', '18,9'],
        ['10', '10', '62', '19,8'],
      ],
    },
    notes: ['Mide al final del día, cuando los dedos están más anchos.'],
  },
  cadenas: {
    title: 'Guía de largo de cadenas',
    description: 'Elige el largo según dónde quieres que caiga sobre el cuerpo.',
    image: {
      src: '/mock/size-guide-cadenas.svg',
      alt: 'Largos de cadena sobre el cuello y el pecho',
    },
    table: {
      columns: ['Largo (cm)', 'Dónde cae'],
      rows: [
        ['40', 'Base del cuello'],
        ['45', 'Clavícula'],
        ['50', 'Sobre el pecho'],
        ['60', 'Bajo el pecho'],
      ],
    },
  },
  aretes: {
    title: 'Guía de tamaño de aretes',
    description: 'El diámetro indica el tamaño total visible del arete.',
    image: { src: '/mock/size-guide-aretes.svg', alt: 'Diámetros de aretes' },
    table: {
      columns: ['Diámetro (mm)', 'Estilo'],
      rows: [
        ['8', 'Discreto'],
        ['12', 'Diario'],
        ['20', 'Destacado'],
      ],
    },
  },
  pulseras: {
    title: 'Guía de largo de pulseras',
    description: 'Mide tu muñeca con una cinta y suma 1 a 2 cm para que quede cómoda.',
    image: { src: '/mock/size-guide-pulseras.svg', alt: 'Cómo medir la muñeca' },
    table: {
      columns: ['Muñeca (cm)', 'Largo de pulsera (cm)'],
      rows: [
        ['14', '16'],
        ['15,5', '17'],
        ['17', '18,5'],
        ['18,5', '20'],
      ],
    },
  },
  dijes: {
    title: 'Guía de tamaño de dijes',
    description: 'Referencia de alto aproximado, sin contar la argolla.',
    image: { src: '/mock/size-guide-dijes.svg', alt: 'Tamaños de dijes' },
    table: {
      columns: ['Tamaño', 'Alto (mm)'],
      rows: [
        ['Pequeño', '10'],
        ['Mediano', '15'],
        ['Grande', '22'],
      ],
    },
  },
}

export function getSizeGuide(category: string | undefined): SizeGuide | null {
  return (category && SIZE_GUIDES[category]) || null
}
