# Upgrade Astro and Strapi (local + production)
Branch: chore/upgrade-astro-7-strapi-5-65 (base 1fd2e1e) · Delivery: ask-on-risk · Tests: `pnpm --filter ecommerce test`

## Specs
- S1: Astro storefront upgraded to latest stable (7.x, official integrations included), following best practices; SSG `output: 'static'` and AGENTS.md rules preserved.
- S2: Strapi upgraded to 5.65.0 (https://github.com/strapi/strapi/releases/tag/v5.65.0), all `@strapi/*` pinned without `^`; try `@strapi/upgrade`, fall back to manual pin (AGENTS.md).
- S3: Production updated: storefront (Vercel, deploys from main) and CMS (Dokploy compose NCZJsjFUMk41mb5_htx2a). Database backup confirmed before deploying the CMS.

## Tasks
- T1 (S1) delegated writer: Astro — done (21/21 tests, check ok, 23 pages)
- T2 (S2) delegated writer: Strapi — done (official tool; build, Docker build, empty-db boot ok)
- T3 (S1,S2) independent verification — done, no blockers (follow-up: ecommerce lacks typescript devDependency, pre-existing)
- T4 (S3) production deploy and health check — blocked: merged (PR #1, 715d357) but not live-verified

## Log
- L1 (2026-12-03): "Necesito que acutlices las versiones de mi proyecto de astro y de strapi en local y en produccion https://github.com/strapi/strapi/releases/tag/v5.65.0
  Deberas hacerlo con varios sub agentes, uno para astro y otro para strapi y otros para produccion /astro siguas las buenas practicas primero"
- L2 (2026-12-03): "No hay datos reales en la db de local y prod entonces no importa romperla o eliminarla" -> the S3 backup requirement is waived.
- L3 (2026-12-03): after the merge, invictusjoyas.vercel.app returns DEPLOYMENT_NOT_FOUND, no Vercel deployment exists for 715d357, cmsinvictusjoyas.arbelaeznicolas.dev does not resolve. New Dokploy app e-commerce (b8zG5TPFd0IB-hf1Bqck5, created 16:57Z) expects apps/ecommerce/Dockerfile, absent on main; no deployments yet.
