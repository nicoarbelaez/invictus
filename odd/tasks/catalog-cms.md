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
- T3 CMS schema, boot code, editor labels: S1-S4, S6, delegated, pending
- T5 registry categories, mocks: S3, delegated, pending
- T7 variant gallery: S4, delegated, pending
- T6 generated types, mapper, drift test (after T3, T5): S1, delegated, pending
- T8 smoke against disposable Postgres (after T6): all, delegated, pending

## Log
- L1 (2026-12-03): "Realmente hay un esquema actual, pero puedes borrarlo y eliminarlo por completo. Entonces necesito que crees toda la información, Y puedes tomar la decisión que quieras con las skills. Y dame una propuesta final. Cuando la tengas, cuestiónala y dame el resultado de la mejora de cuestionamiento del plan. Y luego impleméntalo. Hazlo todo con subagentes."
- Boundary: repository and local disposable databases only; no push, deploy or remote data changes.
- Decision (agent, user delegated): set/reloj/otro go to a secondary category `otros`; products stop being localized.
