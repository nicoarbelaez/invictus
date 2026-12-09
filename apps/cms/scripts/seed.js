/**
 * Local test catalog: `pnpm cms:seed` (stop the CMS first).
 * Loads the brand's own media from .tmp/social: products.json and reels.json (TikTok/Instagram catalog + reels).
 * Landing banners use brand videos/frames from the same folder. Skips products whose Slug already exists. Refuses to run against a non-local database.
 */
const fs = require('fs')
const path = require('path')
const { compileStrapi, createStrapi } = require('@strapi/strapi')

const UID = 'api::producto.producto'
const REEL_UID = 'api::reel.reel'
const SOCIAL = path.join(__dirname, '../.tmp/social')
const MIME = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
}
const readSocial = (name) => {
  const file = path.join(SOCIAL, name)
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []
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
        const filepath = path.resolve(SOCIAL, key)
        // Social paths come from hand-written JSON: they must stay inside SOCIAL.
        if (path.relative(SOCIAL, filepath).startsWith('..')) {
          throw new Error(`Media path "${key}" is outside ${SOCIAL}`)
        }
        const mimetype = MIME[path.extname(filepath).toLowerCase()]
        if (!mimetype) throw new Error(`Unsupported media extension: ${key}`)
        const [file] = await strapi
          .plugin('upload')
          .service('upload')
          .upload({
            data: {},
            files: {
              filepath,
              originalFilename: path.basename(filepath),
              mimetype,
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

    for (const product of readSocial('products.json')) {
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
      if (product.Video) data.Video = await media(product.Video)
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

    for (const reel of readSocial('reels.json')) {
      if (await strapi.documents(REEL_UID).findFirst({ filters: { Url: reel.Url } })) {
        strapi.log.info(`[seed] reel ${reel.Url} already exists`)
        continue
      }
      let producto
      if (reel.Producto) {
        producto = (await strapi.documents(UID).findFirst({ filters: { Slug: reel.Producto } }))?.documentId
        if (!producto) strapi.log.warn(`[seed] reel ${reel.Url}: product ${reel.Producto} not found, no relation`)
      }
      await strapi.documents(REEL_UID).create({
        data: {
          Video: await media(reel.Video),
          Portada: await media(reel.Portada),
          Texto: reel.Texto,
          Url: reel.Url,
          Orden: reel.Orden,
          ...(producto && { Producto: producto }),
        },
        status: 'published',
      })
      strapi.log.info(`[seed] reel ${reel.Url} created`)
    }

    // Landing banner: SEED_BANNERS unset = 3 slides only while the es list is empty; N (0..3) forces N.
    const forced = process.env.SEED_BANNERS
    if (forced !== undefined && !/^[0-3]$/.test(forced)) throw new Error('SEED_BANNERS must be 0..3')
    const GLOBAL_UID = 'api::global.global'
    const globalDoc = await strapi.documents(GLOBAL_UID).findFirst({ locale: 'es', status: 'draft', populate: ['CarruselBanner'] })
    const existing = globalDoc?.CarruselBanner?.length ?? 0
    if (forced === undefined && existing > 0) {
      strapi.log.info(`[seed] banners: kept (${existing} existing)`)
    } else {
      // Placeholder hero art (AI drafts, 16:9 + a 4:5 mobile crop) in .tmp/social/banners.
      // Two slides carry copy and a button (the subject sits right, the left stays free for the text);
      // the last one is image only and the whole picture is the link.
      const slideDefs = [
        { img: 'banners/banner-1-cadenas.webp', mobile: 'banners/banner-1-cadenas-m.webp', Titulo: 'Cadenas en oro 18K', Texto: 'Eslabones de acabado cuidado, hechos para acompañarte todos los días.', TextoBoton: 'Ver cadenas', Url: '/category/cadenas' },
        { img: 'banners/banner-2-aretes.webp', mobile: 'banners/banner-2-aretes-m.webp', Titulo: 'Aretes con carácter', Texto: 'Diseños clásicos en oro 18K, con garantía de por vida.', TextoBoton: 'Ver aretes', Url: '/category/aretes' },
        { img: 'banners/banner-3-coleccion.webp', mobile: 'banners/banner-3-coleccion-m.webp', Url: '/catalogo' },
      ]
      const slides = []
      for (const s of slideDefs.slice(0, forced === undefined ? 3 : Number(forced))) {
        slides.push({
          Imagen: await media(s.img),
          ...(s.mobile && { ImagenMovil: await media(s.mobile) }),
          ...(s.Titulo && { Titulo: s.Titulo }),
          ...(s.Texto && { Texto: s.Texto }),
          ...(s.TextoBoton && { TextoBoton: s.TextoBoton }),
          Enlace: { Url: s.Url, AbrirEnNuevaPestana: false },
        })
      }
      let documentId = globalDoc?.documentId
      if (documentId) {
        // Only CarruselBanner: AnnouncementBar, Metadatos and Marca stay as the user left them.
        await strapi.documents(GLOBAL_UID).update({ documentId, locale: 'es', data: { CarruselBanner: slides } })
      } else {
        // Metadatos is required: mirror the storefront fallback texts (site-settings.ts).
        const created = await strapi.documents(GLOBAL_UID).create({
          locale: 'es',
          data: {
            Metadatos: {
              TituloCorto: 'Invictus Joyas',
              TituloLargo: 'Invictus Joyas | Joyería en Oro 18K en Cali, Colombia',
              Descripcion:
                'Joyería en Oro 18K en Cali, Colombia. Cadenas, dijes, aretes, rosarios y joyas personalizadas con garantía de por vida y envíos nacionales.',
            },
            CarruselBanner: slides,
          },
        })
        documentId = created.documentId
      }
      await strapi.documents(GLOBAL_UID).publish({ documentId, locale: 'es' })
      strapi.log.info(`[seed] banners: ${slides.length} slides written (${existing} existing)`)
    }

    // Social profiles: written only while the es list is empty (same rule as banners). No follower counts by design.
    const socialDoc = await strapi.documents(GLOBAL_UID).findFirst({ locale: 'es', status: 'draft', populate: ['RedesSociales'] })
    const socialExisting = socialDoc?.RedesSociales?.length ?? 0
    if (socialExisting > 0) {
      strapi.log.info(`[seed] social profiles: kept (${socialExisting} existing)`)
    } else {
      const profiles = [
        { Red: 'Instagram', Usuario: 'invictusjoyas', Nombre: 'Invictus Joyería', Bio: 'Joyería y relojería. Oro nacional 18K y oro italiano ley 750, garantizados.' },
        { Red: 'TikTok', Usuario: 'invictusjoyas', Nombre: 'Invictus Joyas', Bio: 'Oro 18K. Cali, Colombia. Garantía para toda la vida.' },
      ]
      // The banners step above guarantees the es Global exists.
      const { documentId } = socialDoc ?? (await strapi.documents(GLOBAL_UID).findFirst({ locale: 'es', status: 'draft' }))
      await strapi.documents(GLOBAL_UID).update({ documentId, locale: 'es', data: { RedesSociales: profiles } })
      await strapi.documents(GLOBAL_UID).publish({ documentId, locale: 'es' })
      strapi.log.info(`[seed] social profiles: ${profiles.length} written`)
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
