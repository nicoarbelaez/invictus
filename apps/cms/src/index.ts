import type { Core } from '@strapi/strapi'
import { errors } from '@strapi/utils'

import { applyEditorLabels } from './editor-labels'
import { findPriceError, findRepeatedVariantId } from './variant-ids'

/** Default content locale for Invictus (storefront + admin Content Manager). */
const DEFAULT_CONTENT_LOCALE = {
  code: 'es',
  name: 'Español (es)',
} as const

/** Secondary locale for future EN translations (not the default). */
const ENGLISH_LOCALE = {
  code: 'en',
  name: 'English (en)',
} as const

/**
 * Ensure content locales: Spanish default + English available.
 * STRAPI_PLUGIN_I18N_INIT_LOCALE_CODE only seeds the first locale on empty DB;
 * this bootstrap keeps es as default even if en was created first.
 * @see https://docs.strapi.io/cms/features/internationalization
 */
async function ensureContentLocales(strapi: Core.Strapi): Promise<void> {
  const locales = strapi.plugin('i18n')?.service('locales')
  if (!locales) return

  const ensureLocale = async (locale: { code: string; name: string }) => {
    const existing = await locales.findByCode(locale.code)
    if (!existing) {
      await locales.create(locale)
      strapi.log.info(`[i18n] Created locale ${locale.code} (${locale.name})`)
      return
    }
    if (existing.name !== locale.name) {
      await locales.update({ id: existing.id }, { name: locale.name })
      strapi.log.info(`[i18n] Renamed locale ${locale.code} → ${locale.name}`)
    }
  }

  await ensureLocale(DEFAULT_CONTENT_LOCALE)
  await ensureLocale(ENGLISH_LOCALE)

  const currentDefault = await locales.getDefaultLocale()
  if (currentDefault !== DEFAULT_CONTENT_LOCALE.code) {
    await locales.setDefaultLocale({ code: DEFAULT_CONTENT_LOCALE.code })
    strapi.log.info(`[i18n] Default content locale set to ${DEFAULT_CONTENT_LOCALE.code}`)
  }
}

/**
 * Move `global` entries created under `en` (old default) to `es` when no Spanish row exists yet.
 * Existing `es` and `en` content is never overwritten. Safe to re-run.
 */
async function migrateGlobalFromEnToEs(strapi: Core.Strapi): Promise<void> {
  const query = strapi.db.query('api::global.global')

  // Read before moving: draft and published rows share a documentId and must move together.
  const spanish = await query.findMany({
    where: { locale: DEFAULT_CONTENT_LOCALE.code },
    select: ['documentId'],
  })
  const translated = new Set(spanish.map((row) => row.documentId))
  const english = await query.findMany({
    where: { locale: ENGLISH_LOCALE.code },
    select: ['id', 'documentId'],
  })
  const pending = english.filter((row) => !translated.has(row.documentId))

  for (const row of pending) {
    await query.update({ where: { id: row.id }, data: { locale: DEFAULT_CONTENT_LOCALE.code } })
  }

  if (pending.length > 0) {
    strapi.log.info(`[i18n] Migrated ${pending.length} global row(s) from en → es`)
  }
}

/**
 * Permissions stored before a schema change list fields that no longer exist, so Editor and Author
 * cannot edit the new ones. Stale = a field-level permission on `uid` without the `marker` field: it
 * gets every current field, as on a fresh install. Runs before Strapi's own permission cleanup.
 */
async function repairStalePermissions(
  strapi: Core.Strapi,
  uid: 'api::producto.producto' | 'api::global.global',
  marker: string
): Promise<void> {
  const query = strapi.db.query('admin::permission')
  const { actionProvider } = strapi.service('admin::permission')
  const fields: string[] = strapi
    .service('admin::content-type')
    .getNestedFields(strapi.contentTypes[uid], { components: strapi.components })

  // Role permissions only (not API tokens), never Super Admin: Strapi resets that one itself.
  const permissions = await query.findMany({
    where: { subject: uid, role: { code: { $ne: 'strapi-super-admin' } } },
  })

  let repaired = 0
  for (const { id, action, properties } of permissions) {
    if (!(await actionProvider.appliesToProperty('fields', action, uid))) continue
    if (!Array.isArray(properties?.fields) || properties.fields.includes(marker)) continue
    await query.update({ where: { id }, data: { properties: { ...properties, fields } } })
    repaired++
  }

  if (repaired > 0) strapi.log.info(`[permissions] Repaired ${repaired} stale ${uid} permission(s)`)
}

/** Editor gets read/update/publish on Global when it has none (Strapi grants nothing by default). */
async function ensureEditorGlobalPermissions(strapi: Core.Strapi): Promise<void> {
  const uid = 'api::global.global'
  const query = strapi.db.query('admin::permission')
  const { actionProvider } = strapi.service('admin::permission')
  const fields: string[] = strapi
    .service('admin::content-type')
    .getNestedFields(strapi.contentTypes[uid], { components: strapi.components })
  const role = await strapi.db.query('admin::role').findOne({ where: { code: 'strapi-editor' } })
  if (!role) return

  // Global is localized: Strapi purges permissions on localized types that lack `locales` at boot.
  const locales: string[] = (await strapi.plugin('i18n').service('locales').find()).map(
    (l: { code: string }) => l.code,
  )

  let created = 0
  for (const verb of ['read', 'update', 'publish']) {
    const action = `plugin::content-manager.explorer.${verb}`
    if (await query.findOne({ where: { action, subject: uid, role: role.id } })) continue
    const properties: Record<string, string[]> = {}
    if (await actionProvider.appliesToProperty('fields', action, uid)) properties.fields = fields
    if (await actionProvider.appliesToProperty('locales', action, uid)) properties.locales = locales
    await query.create({ data: { action, subject: uid, properties, conditions: [], role: role.id } })
    created++
  }

  if (created > 0) strapi.log.info(`[permissions] Granted ${created} global permission(s) to Editor`)
}

/**
 * Strapi grants Editor and Author nothing on a new content type, so give them create/read/update/
 * delete/publish on reels. Idempotent: only missing action+role pairs are created.
 */
async function ensureReelPermissions(strapi: Core.Strapi): Promise<void> {
  const uid = 'api::reel.reel'
  const query = strapi.db.query('admin::permission')
  const { actionProvider } = strapi.service('admin::permission')
  const fields: string[] = strapi
    .service('admin::content-type')
    .getNestedFields(strapi.contentTypes[uid], { components: strapi.components })
  const roles = await strapi.db
    .query('admin::role')
    .findMany({ where: { code: { $in: ['strapi-editor', 'strapi-author'] } } })

  let created = 0
  for (const role of roles) {
    for (const verb of ['create', 'read', 'update', 'delete', 'publish']) {
      const action = `plugin::content-manager.explorer.${verb}`
      const existing = await query.findOne({ where: { action, subject: uid, role: role.id } })
      if (existing) continue
      const properties = (await actionProvider.appliesToProperty('fields', action, uid)) ? { fields } : {}
      // Mirrors Strapi's defaults: Author only touches entries it created.
      const conditions = role.code === 'strapi-author' && verb !== 'create' ? ['admin::is-creator'] : []
      await query.create({ data: { action, subject: uid, properties, conditions, role: role.id } })
      created++
    }
  }

  if (created > 0) strapi.log.info(`[permissions] Granted ${created} reel permission(s) to Editor/Author`)
}

// Publishing, unpublishing or deleting one of these triggers a redeploy
const REDEPLOY_TRIGGER_MODELS: string[] = [
  'api::producto.producto',
  'api::reel.reel',
  'api::global.global',
]

// ── Deploy providers

async function triggerDokployRedeploy(strapi: Core.Strapi): Promise<void> {
  const url = process.env.DOKPLOY_REDEPLOY_URL
  const composeId = process.env.DOKPLOY_COMPOSE_ID
  const title = process.env.DOKPLOY_TITLE
  const description = process.env.DOKPLOY_DESCRIPTION
  const apiKey = process.env.DOKPLOY_API_KEY

  const missing = [
    !url && 'DOKPLOY_REDEPLOY_URL',
    !composeId && 'DOKPLOY_COMPOSE_ID',
    !apiKey && 'DOKPLOY_API_KEY',
  ].filter(Boolean)

  if (missing.length > 0) {
    strapi.log.error(`[dokploy] Missing required env vars: ${missing.join(', ')}`)
    return
  }

  try {
    const res = await fetch(url!, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json',
        'x-api-key': apiKey!,
      },
      body: JSON.stringify({ composeId, title, description }),
    })

    if (!res.ok) {
      const body = await res.text()
      strapi.log.error(`[dokploy] Redeploy failed — HTTP ${res.status}: ${body}`)
    } else {
      strapi.log.info('[dokploy] Redeploy triggered successfully')
    }
  } catch (err) {
    strapi.log.error(
      `[dokploy] Redeploy request threw: ${err instanceof Error ? err.message : String(err)}`
    )
  }
}

// ── Cooldown — in-memory, resets on server restart
let lastRedeployAt = 0

async function triggerRedeploy(strapi: Core.Strapi): Promise<void> {
  // Off unless explicitly enabled: publishing does not rebuild the storefront yet.
  if (process.env.DEPLOY_PROVIDER !== 'dokploy') return

  const cooldownMs = parseInt(process.env.DEPLOY_COOLDOWN_MS ?? '60000', 10)
  const now = Date.now()
  const elapsed = now - lastRedeployAt

  if (lastRedeployAt > 0 && elapsed < cooldownMs) {
    const remainingSec = Math.ceil((cooldownMs - elapsed) / 1000)
    strapi.log.info(`[deploy] Cooldown activo — redeploy omitido (faltan ${remainingSec}s)`)
    return
  }

  lastRedeployAt = now
  return triggerDokployRedeploy(strapi)
}

// ── Document Service middleware

/** Rejects a product whose current variant list repeats an id, or a price below 1. */
async function assertValidVariants(
  strapi: Core.Strapi,
  params: { documentId?: string; data?: Record<string, unknown> }
): Promise<void> {
  const { documentId, data } = params
  if (!data) return

  let tipo = data.Tipo as string | undefined
  // Partial updates (API) may omit Tipo: read the stored one.
  if (!tipo && documentId) {
    const draft = await strapi
      .documents('api::producto.producto')
      .findOne({ documentId, status: 'draft' })
    tipo = draft?.Tipo
  }

  // The schema `min` is not enforced on biginteger.
  const priceError = findPriceError(tipo, data)
  if (priceError) throw new errors.ValidationError(priceError)

  const repeated = findRepeatedVariantId(tipo, data)
  if (repeated) {
    throw new errors.ValidationError(
      `Hay variantes repetidas: "${repeated}". Cambia la medida, el nombre o la referencia de una de ellas.`
    )
  }
}

// ── Strapi app

export default {
  register({ strapi }: { strapi: Core.Strapi }) {
    strapi.documents.use(async (context, next) => {
      const { uid, action } = context
      const params = context.params as {
        documentId?: string
        data?: Record<string, unknown>
        status?: string
      }

      if (uid === 'api::producto.producto' && (action === 'create' || action === 'update')) {
        await assertValidVariants(strapi, params)
      }

      const result = await next()

      // create/update with status "published" publishes without a separate publish action.
      const changesStorefront =
        ['publish', 'unpublish', 'delete'].includes(action) ||
        ((action === 'create' || action === 'update') && params.status === 'published')

      // Not awaited: a slow deploy provider must not hold the editor's request.
      if (changesStorefront && REDEPLOY_TRIGGER_MODELS.includes(uid)) void triggerRedeploy(strapi)

      return result
    })
  },

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureContentLocales(strapi)
    await migrateGlobalFromEnToEs(strapi)
    await applyEditorLabels(strapi)
    await repairStalePermissions(strapi, 'api::producto.producto', 'Tipo')
    await repairStalePermissions(strapi, 'api::global.global', 'RedesSociales.Usuario')
    await ensureEditorGlobalPermissions(strapi)
    await ensureReelPermissions(strapi)
  },
}
