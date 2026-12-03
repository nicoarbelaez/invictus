# Dokploy deployment and CI/CD
Branch: ci/dokploy-deploy · Delivery: ask-on-risk · Tests: `pnpm --filter ecommerce test`

## Specs
- S1: Finish the Dokploy setup; remove unnecessary env vars; test domains (invictus.arbelaeznicolas.dev, cmsinvictus.arbelaeznicolas.dev).
- S2: Optimized Dockerfile for the storefront.
- S3: Design B: GitHub verifies and only then calls the Dokploy API; PRs only verify. Reuse the existing Dokploy API key. Dokploy auto-deploy off.
- S4: CMS and storefront up and checked. CMS publish -> storefront rebuild is out of scope.

## Tasks
- T1 (S2) inline: Dockerfile, nginx, .dockerignore — pending
- T2 (S1) inline: env cleanup, URLs, publish hook off — pending
- T3 (S3) inline: workflow, deploy script, secrets — pending
- T4 (S4) inline: Dokploy settings, deploy, health checks — pending

## Log
- L1 (2026-12-03): "Estoy migrando el front de vercel a dokploy [...] solo hace falta eliminar env inecesarias y adaptarlo para dokploy todo [...] configurar el Dockerfile para hacer un despliegue y revisar de que ambos servicios estén levantados [...] agregues un pequeño CLI para que se haga el despliegue en cada commit o PR en main. [...] la configuración de que cuando se hace un cambio en el CMS, el frontend se redespliegue [...] De momento no se hace."
- L2: chose "B: Deploy con verificación ... y reusar la key de los otros proyectos". Repo will become private.
