/**
 * Local test catalog: `pnpm cms:seed` (stop the CMS first).
 * Photos are public domain pieces from The Met on Wikimedia Commons, downloaded on first run.
 * Skips products whose Slug already exists. Refuses to run against a non-local database.
 */
const fs = require('fs')
const path = require('path')
const { compileStrapi, createStrapi } = require('@strapi/strapi')

const UID = 'api::producto.producto'
const CACHE = path.join(__dirname, '../.tmp/seed-images')

const PHOTOS = {
  ring1: 'Gold ring MET DP109248.jpg',
  ring2: 'Gold ring with carnelian ring stone MET DP135918.jpg',
  ring3: 'Gold finger ring MET sf74514051.jpg',
  chain1: 'Necklace, chain MET SF2213969.jpg',
  chain2: 'Necklace, chain MET sf951617color.jpg',
  bracelet1: 'Gold bracelet MET DT333008.jpg',
  bracelet2: 'Electrotype copy of a gold bracelet MET sf74513552rod.jpg',
  bracelet3: 'Electrotype copy of a gold bracelet MET sf74513553rod.jpg',
  anklet: 'Claw Anklet of Sithathoryunet MET DP348609.jpg',
  stud: 'Earring disc MET sf74513381ab.jpg',
  hoop1: 'Hoop Earring MET 68.136.16 EGDP019548.jpg',
  hoop2: 'Hoop Earring MET 68.136.15 EGDP019545.jpg',
  drop: 'One of a Pair of Gold Earrings with Garnets MET dp30525.jpg',
  pendant1: 'Gold pendant MET GR739.jpg',
  pendant2: 'Gold pendant disk MET DT333007edited.jpg',
  clasp1: 'Clasp MET DP114855.jpg',
  clasp2: 'Clasp MET 142450.jpg',
}

const gold = { Material: 'Oro 18K', ColorMetal: 'Amarillo' }

// `Imagenes` holds PHOTOS keys; they are replaced by uploaded media ids.
const PRODUCTS = [
  {
    Tipo: 'Anillo',
    Slug: 'anillo-solitario-clasico',
    Nombre: 'Anillo solitario clásico',
    ...gold,
    Precio: 1180000,
    PesoGramos: 2.4,
    Destacado: true,
    Nuevo: true,
    Imagenes: ['ring1', 'ring3'],
    VariantesTalla: [
      { Talla: 6, Referencia: 'AN-001-6', PesoGramos: 2.2 },
      { Talla: 7, Referencia: 'AN-001-7' },
      { Talla: 8, Referencia: 'AN-001-8', PesoGramos: 2.6, Imagenes: ['ring2'] },
    ],
  },
  {
    Tipo: 'Cadena',
    Slug: 'cadena-gucci',
    Nombre: 'Cadena Gucci',
    ...gold,
    Precio: 1250000,
    Tejido: 'Gucci',
    Broche: 'Mosquetón',
    AnchoMm: 2.5,
    Destacado: true,
    Imagenes: ['chain1', 'chain2'],
    VariantesLargo: [
      { LargoCm: 45, Referencia: 'CA-001-45', Precio: 1130000, PesoGramos: 2.9 },
      { LargoCm: 50, Referencia: 'CA-001-50', PesoGramos: 3.2 },
      {
        LargoCm: 60,
        Referencia: 'CA-001-60',
        Precio: 1490000,
        PesoGramos: 3.8,
        Imagenes: ['chain2'],
      },
    ],
  },
  {
    Tipo: 'Pulsera',
    Slug: 'pulsera-clasica',
    Nombre: 'Pulsera clásica',
    ...gold,
    Precio: 1780000,
    PesoGramos: 4,
    Descuento: 15,
    Imagenes: ['bracelet1', 'bracelet2'],
    VariantesLargo: [
      { LargoCm: 17, Referencia: 'PU-001-17' },
      { LargoCm: 19, Referencia: 'PU-001-19', Precio: 1920000, PesoGramos: 4.4 },
    ],
  },
  {
    Tipo: 'Tobillera',
    Slug: 'tobillera-garra',
    Nombre: 'Tobillera garra',
    ...gold,
    Precio: 890000,
    PesoGramos: 2.1,
    LargoCm: 24,
    Imagenes: ['anklet'],
  },
  {
    Tipo: 'Manilla tejida',
    Slug: 'manilla-tejida',
    Nombre: 'Manilla tejida',
    Precio: 120000,
    MaterialHilo: 'Algodón encerado',
    Ajustable: true,
    Imagenes: ['bracelet3'],
    VariantesManilla: [
      { Nombre: 'Rojo', LargoCm: 17, ColorHilo: 'Rojo', Referencia: 'MA-001-R' },
      { Nombre: 'Negro', LargoCm: 19, ColorHilo: 'Negro', Referencia: 'MA-001-N' },
    ],
  },
  {
    Tipo: 'Topos',
    Slug: 'topos-disco',
    Nombre: 'Topos disco',
    ...gold,
    Precio: 420000,
    PesoGramos: 1.1,
    DiametroMm: 6,
    Imagenes: ['stud'],
  },
  {
    Tipo: 'Candongas',
    Slug: 'candongas-lisas',
    Nombre: 'Candongas lisas',
    ...gold,
    Precio: 960000,
    PesoGramos: 2.2,
    Destacado: true,
    Imagenes: ['hoop1', 'hoop2'],
    VariantesDiametro: [
      { DiametroMm: 15, Referencia: 'CD-001-15' },
      { DiametroMm: 20, Referencia: 'CD-001-20', Precio: 1150000, Imagenes: ['hoop2'] },
    ],
  },
  {
    Tipo: 'Aretes',
    Slug: 'aretes-granate',
    Nombre: 'Aretes con granate',
    ...gold,
    Precio: 890000,
    PesoGramos: 1.8,
    AltoMm: 22,
    Imagenes: ['drop'],
  },
  {
    Tipo: 'Dije',
    Slug: 'dije-medallon',
    Nombre: 'Dije medallón',
    ...gold,
    Precio: 640000,
    PesoGramos: 1.4,
    AnchoMm: 14,
    Nuevo: true,
    Imagenes: ['pendant1', 'pendant2'],
    VariantesAlto: [
      { AltoMm: 14, Referencia: 'DI-001-14' },
      {
        AltoMm: 20,
        Referencia: 'DI-001-20',
        Precio: 820000,
        PesoGramos: 2,
        Imagenes: ['pendant2'],
      },
    ],
  },
  {
    Tipo: 'Broche',
    Slug: 'broche-candado',
    Nombre: 'Broche candado de oro',
    ...gold,
    Precio: 380000,
    PesoGramos: 1.2,
    Broche: 'Candado',
    AltoMm: 10,
    AnchoMm: 8,
    Imagenes: ['clasp1'],
  },
  {
    Tipo: 'Broche',
    Slug: 'broche-reasa',
    Nombre: 'Broche reasa de oro',
    ...gold,
    Precio: 210000,
    PesoGramos: 0.6,
    Broche: 'Reasa',
    AltoMm: 7,
    AnchoMm: 6,
    Imagenes: ['clasp2'],
  },
  {
    Tipo: 'Set',
    Slug: 'set-cadena-y-pulsera',
    Nombre: 'Set cadena y pulsera',
    ...gold,
    Precio: 2850000,
    PesoGramos: 7.2,
    Imagenes: ['chain1', 'bracelet1'],
    Opciones: [
      { Nombre: 'Juego corto', Referencia: 'SE-001-C' },
      { Nombre: 'Juego largo', Referencia: 'SE-001-L', Precio: 3100000 },
    ],
  },
]

async function download(key) {
  const file = path.join(CACHE, `${key}.jpg`)
  if (fs.existsSync(file)) return file
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(PHOTOS[key])}?width=1280`
  const res = await fetch(url, { headers: { 'User-Agent': 'catalog-seed-script/1.0' } })
  if (!res.ok) throw new Error(`Could not download "${PHOTOS[key]}": HTTP ${res.status}`)
  fs.mkdirSync(CACHE, { recursive: true })
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()))
  return file
}

async function main() {
  // Test data must never reach a real deployment or trigger its rebuild.
  delete process.env.DEPLOY_PROVIDER
  const strapi = await createStrapi(await compileStrapi()).load()
  try {
    const host = strapi.config.get('database.connection.connection.host')
    if (!['localhost', '127.0.0.1'].includes(host) || process.env.NODE_ENV === 'production') {
      throw new Error(`Refusing to seed: database host "${host}" is not a local development one`)
    }

    const uploaded = new Map()
    const media = async (key) => {
      if (!uploaded.has(key)) {
        const filepath = await download(key)
        const [file] = await strapi
          .plugin('upload')
          .service('upload')
          .upload({
            data: {},
            files: {
              filepath,
              originalFilename: `${key}.jpg`,
              mimetype: 'image/jpeg',
              size: fs.statSync(filepath).size,
            },
          })
        uploaded.set(key, file.id)
      }
      return uploaded.get(key)
    }
    const mediaList = async (keys = []) => {
      const ids = []
      for (const key of keys) ids.push(await media(key))
      return ids
    }

    for (const product of PRODUCTS) {
      const existing = await strapi.documents(UID).findFirst({ filters: { Slug: product.Slug } })
      if (existing) {
        strapi.log.info(`[seed] ${product.Slug} already exists`)
        continue
      }
      const data = {
        ...product,
        Descripcion: `${product.Nombre}. Producto de prueba para el catálogo local; no está a la venta.`,
        Imagenes: await mediaList(product.Imagenes),
      }
      for (const [field, rows] of Object.entries(data)) {
        if (!field.startsWith('Variantes') && field !== 'Opciones') continue
        data[field] = []
        for (const row of rows) {
          data[field].push({ ...row, Imagenes: await mediaList(row.Imagenes) })
        }
      }
      await strapi.documents(UID).create({ data, status: 'published' })
      strapi.log.info(`[seed] ${product.Slug} created`)
    }

    const tokens = strapi.service('admin::api-token')
    const name = 'storefront-local'
    if (!(await tokens.exists({ name }))) {
      const token = await tokens.create({
        name,
        description: 'Local storefront build',
        type: 'read-only',
        lifespan: null,
      })
      const out = path.join(__dirname, '../.tmp/storefront-token')
      fs.mkdirSync(path.dirname(out), { recursive: true })
      fs.writeFileSync(out, token.accessKey)
      strapi.log.info(`[seed] Read-only API token saved to ${out}`)
    }
  } finally {
    await strapi.destroy()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
