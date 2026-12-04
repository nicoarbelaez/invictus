# Jewelry catalog CMS (Strapi) rebuilt from the Zod domain
Branch: feat/catalog-cms (from develop). Delivery: ask-on-risk. Tests: apps/ecommerce `vitest run`, `tsc --noEmit`, `astro build`; apps/cms `tsc --noEmit`, `strapi build`.
Previous work: docs/plans/2026-12-03-variantes-y-especificaciones.md, odd/tasks/product-variants.md

## Specs
- S1: "me crees el mismo esquema de /zod lo sincronices y lo adaptes para Strapi".
- S2: "que no sea un CMS de propósito general, sino exactamente para lo que estamos creando"; "mucho más fácil crearlo y que la UX [...] sea muy fácil [...] van a usar personal no técnico".
- S3: "ya hayan categorías definidas, que no se pueden modificar, que estén hardcodeadas. Que si necesita agregar otra categoría toca escribirla. Y de ahí en adelante se pueden comenzar a crear."
- S4: "Pueden existir productos, opciones de tipo de producto, cada tipo de producto puede tener sus propias imágenes."
- S5: "No lo dejes como la única opción [...] Es una recomendación que puedes tomar, rechazar o mejorar."
- S6: "Realmente hay un esquema actual, pero puedes borrarlo y eliminarlo por completo [...] necesito que crees toda la información".

## Tasks
Design: docs/plans/2026-12-03-catalogo-strapi.md
- T1 proposal, T2 challenge: done
- T3 CMS schema, boot code, editor labels: S1-S4, S6, delegated, done
- T5 registry categories, mocks: S3, delegated, done
- T7 variant gallery: S4, delegated, done
- T6 generated types, mapper, drift test (after T3, T5): S1, delegated, done
- T8 smoke against disposable Postgres (after T6): all, delegated, done

## Log
- L1 (2026-12-03): "Realmente hay un esquema actual, pero puedes borrarlo y eliminarlo por completo. Entonces necesito que crees toda la información, Y puedes tomar la decisión que quieras con las skills. Y dame una propuesta final. Cuando la tengas, cuestiónala y dame el resultado de la mejora de cuestionamiento del plan. Y luego impleméntalo. Hazlo todo con subagentes."
- Boundary: repository and local disposable databases only; no push, deploy or remote data changes.
- Decision (agent, user delegated): set/reloj/otro go to a secondary category `otros`; products stop being localized.
- Commits: 76500ce (T3), eae9f9f (T5), 0d86cc2 (T7), bbcc361 (T6), ee64495 (label).
- T8 live smoke on disposable Postgres: found B1 (variant price <= 0 published) and B2 (Editor/Author lose product fields on upgrade). Both fixed and checked live; admin UI and storefront build not re-run against the CMS after the fix.
- Unchecked: real Cloudinary upload, real Dokploy redeploy, ColorMetal condition in browser. Not pushed.
- Known: unchecking `Tipo` for Editor/Author on purpose is restored on restart.
- L2 (2026-12-03): "quiero que quites el mock de los productos, lo elimines por completo, que no haya nada más, solamente el sub, y que agregues productos de prueba con imágenes reales de prueba. No quiero que crees más ramas, hazlo en la rama actual."
- S7 (assumption: "sub" = stub/seed): product mocks removed; CMS_MOCK=true is an empty stub; `pnpm cms:seed` loads 12 test products with public domain photos into a local Strapi. Done: seed run, storefront built against it (26 pages), 93 tests, tsc, eslint, empty build pass.
- With CMS_MOCK=true (Dockerfile default) a deployed storefront has no products.
