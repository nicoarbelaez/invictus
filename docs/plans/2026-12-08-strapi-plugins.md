# Strapi plugins for Invictus (Strapi 5.65.0)

Research date: 2026-12-08. Sources: npm registry (versions, peerDeps, weekly downloads), docs.strapi.io. Nothing installed.

Already installed: `@strapi-community/plugin-seo`, `@strapi/plugin-color-picker`, `@strapi/provider-upload-cloudinary`, i18n.

## Prioritized

| # | Candidate | Verdict | Why | Risk |
|---|---|---|---|---|
| 1 | Native Preview (`config/admin`) | Must | Editors see a product before publishing | Strict SSG has no draft rendering: needs a separate preview build/server (AGENTS.md exception) |
| 2 | Native webhooks (`entry.publish`/`unpublish`, per content type) | Must | Publish → Dokploy redeploy | Needs debounce (10 publishes = 10 builds) |
| 3 | `strapi-plugin-publisher` 2.3.0 (peer ^5.34, MIT, ~10.7k/wk) | Should | Free scheduled publish/unpublish (campaigns); paid Releases alternative | Unverified: scheduled publish fires `entry.publish` webhook |
| 4 | `@strapi/plugin-documentation` 5.65.0 (official) | Should | OpenAPI of the schema | Gate it or disable in prod |
| 5 | `strapi-plugin-config-sync` 3.3.0 (MIT, ~19k/wk) | Should | Roles/permissions/webhooks/locales in git (we already hit stale permissions) | Manual import in prod only |
| 6 | `strapi-plugin-multi-select` 2.1.2 | Later | If producto enums become multi-valued | Custom field: typegen + Zod mapper |
| 7 | `strapi-plugin-meilisearch` 0.16.7 (official Meili org) | Later | Live faceted search | New Meilisearch service; pre-1.0 |
| 8 | `strapi-plugin-rate-limit` 0.4.0 | Skip | ~78 downloads/wk | Use Traefik/Cloudflare limits |

Skipped: REST cache (no runtime reads in SSG), populate-deep (native populate is enough, huge payloads), GraphQL (REST + typegen works), v4-only plugins (sitemap → use `@astrojs/sitemap`; typesense, transformer, import-export, slugify), Algolia (low adoption, capped free tier), fuzzy-search (runtime calls to Strapi), CKEditor (structured content), Cloudinary helpers (transforms live in `apps/ecommerce/src/lib/media.ts`).

## Future search

Build-time index, no plugin: Fuse.js JSON index built from CMS data at build (supports facets: material, type, price) or Pagefind (HTML index). Move to Meilisearch only for thousands of products or instant typo-tolerant faceting.

## Native Strapi 5.65 features first

- Free: Preview (Live Preview is paid/experimental), Draft & Publish, conditional fields (Boolean/Enum controllers — useful to hide variant fields by Tipo), webhooks, field descriptions in Content Manager ("guías" for editors; extend `apps/cms/src/editor-labels.ts`).
- Paid: Releases, Content History (Growth+), Review Workflows, Audit Logs (Enterprise). Backups: Dokploy Postgres schedules.
- Consider dropping `strapi-typed-client` from `apps/cms/package.json` if its CLI is unused.

## Suggested rollout

1. Webhook redeploy with debounce. 2. Publisher. 3. Preview (decide preview build). 4. Config-sync. 5. Documentation (gated). 6. Build-time search.
