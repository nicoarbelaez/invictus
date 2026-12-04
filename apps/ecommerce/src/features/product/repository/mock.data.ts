import { categoryOf, type Product } from '@/features/product/domain'

// Mock catalog for design work while the Strapi schema is being defined (CMS_MOCK=true).
// Images are neutral placeholders in /public/mock; never use photos from reference sites.

const img = (n: number, alt: string) => ({ src: `/mock/piece-${n}.svg`, alt })

const trust = { certificate: 'Certificado de ley 18K', warrantyMonths: 12 }

type Seed = [
  slug: string,
  title: string,
  grams: number,
  price: number,
  color: 'yellow' | 'white' | 'rose',
  extra?: Partial<Product>,
]

const SEEDS: Seed[] = [
  [
    'anillo-solitario-clasico',
    'Anillo solitario clásico',
    2.4,
    1180000,
    'yellow',
    {
      type: 'anillo',
      measures: { ringSize: 7, innerDiameterMm: 17.3, widthMm: 2, thicknessMm: 1.4 },
      variants: (
        [
          [6, 16.5, 2.2],
          [7, 17.3, 2.4],
          [8, 18.2, 2.6],
          [9, 18.9, 2.8],
        ] as const
      ).map(([ringSize, innerDiameterMm, weightGrams]) => ({
        id: `talla-${ringSize}`,
        name: `Talla ${ringSize}`,
        sku: `INV-001-T${ringSize}`,
        weightGrams,
        measures: { ringSize, innerDiameterMm },
      })),
      trust: { ...trust, newArrival: true },
    },
  ],
  [
    'argolla-media-cana',
    'Argolla media caña 4 mm',
    3.8,
    1690000,
    'yellow',
    {
      type: 'anillo',
      measures: { ringSize: 8, innerDiameterMm: 18.2, widthMm: 4, thicknessMm: 1.5 },
      discount: 0.1,
    },
  ],
  [
    'anillo-sello-oro-blanco',
    'Anillo sello oro blanco',
    5.1,
    2350000,
    'white',
    { type: 'anillo', measures: { ringSize: 9, innerDiameterMm: 18.9, widthMm: 11 } },
  ],
  [
    'cadena-gucci-50',
    'Cadena Gucci 50 cm',
    3.2,
    1250000,
    'yellow',
    {
      type: 'cadena',
      measures: { lengthCm: 50, widthMm: 2.5, thicknessMm: 1 },
      weave: 'gucci',
      clasp: 'pico_loro',
      variants: [
        {
          id: 'largo-45',
          name: '45 cm',
          sku: 'INV-004-45',
          price: 1130000,
          weightGrams: 2.9,
          measures: { lengthCm: 45 },
        },
        {
          id: 'largo-50',
          name: '50 cm',
          sku: 'INV-004-50',
          weightGrams: 3.2,
          measures: { lengthCm: 50 },
        },
        {
          id: 'largo-60',
          name: '60 cm',
          sku: 'INV-004-60',
          price: 1490000,
          weightGrams: 3.8,
          measures: { lengthCm: 60 },
        },
      ],
      trust: { ...trust, bestSeller: true, featured: true },
    },
  ],
  [
    'cadena-cartier-45',
    'Cadena Cartier 45 cm',
    4.6,
    2080000,
    'yellow',
    {
      type: 'cadena',
      measures: { lengthCm: 45, widthMm: 3 },
      weave: 'cartier',
      clasp: 'pico_loro',
      trust: { ...trust, featured: true },
      discount: 0.15,
    },
  ],
  [
    'cadena-rolo-rosa',
    'Cadena rolo oro rosa 50 cm',
    2.9,
    1320000,
    'rose',
    {
      type: 'cadena',
      measures: { lengthCm: 50, widthMm: 2 },
      weave: 'rolo',
      clasp: 'reasa',
    },
  ],
  [
    'topos-esfera-5',
    'Topos esfera 5 mm',
    1.1,
    420000,
    'yellow',
    {
      type: 'topo',
      measures: { diameterMm: 5 },
      closure: 'presion',
      variants: (
        [
          [4, 0.8, 340000],
          [5, 1.1, undefined],
          [6, 1.5, 530000],
        ] as const
      ).map(([diameterMm, weightGrams, price]) => ({
        id: `diametro-${diameterMm}`,
        name: `${diameterMm} mm`,
        sku: `INV-007-${diameterMm}`,
        price,
        weightGrams,
        measures: { diameterMm },
      })),
      trust: { ...trust, featured: true },
    },
  ],
  [
    'argollas-lisas-20',
    'Argollas lisas 20 mm',
    2.2,
    960000,
    'yellow',
    {
      type: 'candonga',
      measures: { diameterMm: 20, thicknessMm: 2 },
      closure: 'click',
      trust: { ...trust, newArrival: true },
    },
  ],
  [
    'aretes-gota-oro-blanco',
    'Aretes gota oro blanco',
    1.8,
    890000,
    'white',
    {
      type: 'candonga_arete',
      measures: { heightMm: 18, widthMm: 7 },
      closure: 'gancho',
      commercial: { sku: 'INV-009', inStock: false, soldOut: true },
    },
  ],
  [
    'pulsera-tejido-lazo',
    'Pulsera tejido lazo 19 cm',
    4.0,
    1780000,
    'yellow',
    {
      type: 'pulsera_manilla',
      measures: { lengthCm: 19, widthMm: 4 },
      weave: 'lazo',
      clasp: 'pico_loro',
      trust: { ...trust, featured: true },
    },
  ],
  [
    'esclava-lisa',
    'Esclava lisa 3 mm',
    6.3,
    2790000,
    'yellow',
    { type: 'pulsera_manilla', measures: { lengthCm: 18, widthMm: 3, thicknessMm: 1.5 } },
  ],
  [
    'dije-virgen-milagrosa',
    'Dije Virgen Milagrosa',
    1.4,
    640000,
    'yellow',
    {
      type: 'dije',
      measures: { widthMm: 12, heightMm: 18, bailMm: 3 },
      trust: { ...trust, bestSeller: true },
    },
  ],
  [
    'dije-corazon',
    'Dije corazón',
    0.9,
    410000,
    'rose',
    {
      type: 'dije',
      measures: { widthMm: 10, heightMm: 10, bailMm: 2.5 },
    },
  ],
  [
    'tobillera-singapur',
    'Tobillera Singapur',
    2.1,
    920000,
    'yellow',
    {
      type: 'tobillera',
      measures: { lengthCm: 24, widthMm: 2 },
      weave: 'singapur',
      clasp: 'reasa',
      variants: [
        {
          id: 'largo-22',
          name: '22 cm',
          sku: 'INV-014-22',
          price: 860000,
          weightGrams: 1.9,
          measures: { lengthCm: 22 },
        },
        {
          id: 'largo-24',
          name: '24 cm',
          sku: 'INV-014-24',
          weightGrams: 2.1,
          measures: { lengthCm: 24 },
        },
      ],
    },
  ],
  [
    'manilla-tejida-balines',
    'Manilla tejida con balines',
    0.8,
    390000,
    'yellow',
    {
      type: 'manilla_tejida',
      measures: { lengthCm: 17, widthMm: 4 },
      threadMaterial: 'nylon',
      threadColor: 'rojo',
      adjustable: true,
      variants: [
        {
          id: 'rojo-17',
          name: 'Rojo 17 cm',
          sku: 'INV-015-R17',
          threadColor: 'rojo',
          weightGrams: 0.8,
          measures: { lengthCm: 17 },
        },
        {
          id: 'negro-19',
          name: 'Negro 19 cm',
          sku: 'INV-015-N19',
          price: 420000,
          threadColor: 'negro',
          weightGrams: 0.9,
          measures: { lengthCm: 19 },
        },
      ],
    },
  ],
  [
    'broche-candado',
    'Broche candado',
    1.2,
    480000,
    'yellow',
    { type: 'broche', clasp: 'candado', measures: { heightMm: 12, widthMm: 8 } },
  ],
  [
    'broche-reasa',
    'Broche reasa',
    0.5,
    210000,
    'yellow',
    { type: 'broche', clasp: 'reasa', measures: { heightMm: 7, widthMm: 7 } },
  ],
]

export const MOCK_PRODUCTS: Product[] = SEEDS.map(
  ([slug, title, grams, price, color, extra], i) => ({
    id: `mock-${i + 1}`,
    slug,
    title,
    description: `${title} en oro ${color === 'white' ? 'blanco' : color === 'rose' ? 'rosa' : 'amarillo'} 18K. Pieza fabricada con oro de ley 750 (75 % oro puro), con certificado y garantía escrita.`,
    shortDescription: `${grams.toLocaleString('es-CO')} g · Oro 18K`,
    images: [img((i % 4) + 1, title), img(((i + 2) % 4) + 1, `${title} puesta`)],
    price,
    metal: { material: 'gold', color, karat: 18, weightGrams: grams },
    commercial: { sku: `INV-${String(i + 1).padStart(3, '0')}`, inStock: true },
    trust,
    ...extra,
    category: categoryOf(extra?.type).slug,
    categoryLabel: categoryOf(extra?.type).label,
  })
)
