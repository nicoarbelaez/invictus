import type { Product, ProductCategoryInfo } from '@/features/product/domain'

// Mock catalog for design work while the Strapi schema is being defined (CMS_MOCK=true).
// Images are neutral placeholders in /public/mock; never use photos from reference sites.

export const MOCK_CATEGORIES: ProductCategoryInfo[] = [
  { slug: 'anillos', label: 'Anillos' },
  { slug: 'cadenas', label: 'Cadenas' },
  { slug: 'aretes', label: 'Aretes' },
  { slug: 'pulseras', label: 'Pulseras' },
  { slug: 'dijes', label: 'Dijes' },
]

const img = (n: number, alt: string) => ({ src: `/mock/piece-${n}.svg`, alt })

const trust = { certificate: 'Certificado de ley 18K', warrantyMonths: 12 }

type Seed = [
  slug: string,
  title: string,
  category: string,
  grams: number,
  price: number,
  color: 'yellow' | 'white' | 'rose',
  extra?: Partial<Product>,
]

const SEEDS: Seed[] = [
  [
    'anillo-solitario-clasico',
    'Anillo solitario clásico',
    'anillos',
    2.4,
    1180000,
    'yellow',
    {
      measurement: { type: 'ring-size', value: 7, system: 'CO' },
      variants: ['6', '7', '8', '9'].map((t) => ({ id: `talla-${t}`, name: `Talla ${t}` })),
      trust: { ...trust, newArrival: true },
    },
  ],
  [
    'argolla-media-cana',
    'Argolla media caña 4 mm',
    'anillos',
    3.8,
    1690000,
    'yellow',
    {
      measurement: { type: 'ring-size', value: 8, system: 'CO' },
      discount: 0.1,
    },
  ],
  ['anillo-sello-oro-blanco', 'Anillo sello oro blanco', 'anillos', 5.1, 2350000, 'white'],
  [
    'cadena-gucci-50',
    'Cadena Gucci 50 cm',
    'cadenas',
    3.2,
    1250000,
    'yellow',
    {
      measurement: { type: 'length', value: 50, unit: 'cm' },
      variants: [
        { id: 'largo-45', name: '45 cm', price: 1130000 },
        { id: 'largo-50', name: '50 cm' },
        { id: 'largo-60', name: '60 cm', price: 1490000 },
      ],
      trust: { ...trust, bestSeller: true, featured: true },
    },
  ],
  [
    'cadena-cartier-45',
    'Cadena Cartier 45 cm',
    'cadenas',
    4.6,
    2080000,
    'yellow',
    {
      measurement: { type: 'length', value: 45, unit: 'cm' },
      trust: { ...trust, featured: true },
      discount: 0.15,
    },
  ],
  [
    'cadena-rolo-rosa',
    'Cadena rolo oro rosa 50 cm',
    'cadenas',
    2.9,
    1320000,
    'rose',
    {
      measurement: { type: 'length', value: 50, unit: 'cm' },
    },
  ],
  [
    'topos-esfera-5',
    'Topos esfera 5 mm',
    'aretes',
    1.1,
    420000,
    'yellow',
    {
      trust: { ...trust, featured: true },
    },
  ],
  [
    'argollas-lisas-20',
    'Argollas lisas 20 mm',
    'aretes',
    2.2,
    960000,
    'yellow',
    {
      measurement: { type: 'diameter', value: 20, unit: 'mm' },
      trust: { ...trust, newArrival: true },
    },
  ],
  [
    'aretes-gota-oro-blanco',
    'Aretes gota oro blanco',
    'aretes',
    1.8,
    890000,
    'white',
    {
      commercial: { soldOut: true },
    },
  ],
  [
    'pulsera-tejido-lazo',
    'Pulsera tejido lazo 19 cm',
    'pulseras',
    4.0,
    1780000,
    'yellow',
    {
      measurement: { type: 'length', value: 19, unit: 'cm' },
      trust: { ...trust, featured: true },
    },
  ],
  ['esclava-lisa', 'Esclava lisa 3 mm', 'pulseras', 6.3, 2790000, 'yellow'],
  [
    'dije-virgen-milagrosa',
    'Dije Virgen Milagrosa',
    'dijes',
    1.4,
    640000,
    'yellow',
    {
      measurement: { type: 'dimensions', width: 12, height: 18, unit: 'mm' },
      trust: { ...trust, bestSeller: true },
    },
  ],
  [
    'dije-corazon',
    'Dije corazón',
    'dijes',
    0.9,
    410000,
    'rose',
    {
      measurement: { type: 'dimensions', width: 10, height: 10, unit: 'mm' },
    },
  ],
]

export const MOCK_PRODUCTS: Product[] = SEEDS.map(
  ([slug, title, category, grams, price, color, extra], i) => ({
    id: `mock-${i + 1}`,
    slug,
    title,
    description: `${title} en oro ${color === 'white' ? 'blanco' : color === 'rose' ? 'rosa' : 'amarillo'} 18K. Pieza fabricada con oro de ley 750 (75 % oro puro), con certificado y garantía escrita.`,
    shortDescription: `${grams.toLocaleString('es-CO')} g · Oro 18K`,
    images: [img((i % 4) + 1, title), img(((i + 2) % 4) + 1, `${title} puesta`)],
    price,
    metal: { material: 'gold', color, karat: 18, weightGrams: grams },
    category,
    categoryLabel: MOCK_CATEGORIES.find((c) => c.slug === category)?.label,
    commercial: { sku: `INV-${String(i + 1).padStart(3, '0')}`, inStock: true },
    trust,
    ...extra,
  })
)
