# Product variants and per-type specifications
Branch: feat/product-variants (from develop). Delivery: ask-on-risk. Tests: `pnpm --filter ecommerce test`, `typecheck`, `lint`.
Design reference: docs/plans/2026-12-03-variantes-y-especificaciones.md

## Specs
- S1: "en las especificaciones no cambia" / "especificaciones también deberán que cambiarse según la variante" (weight, size, SKU, price follow the variant; variant value wins, otherwise inherited).
- S2: "cada categoría tiene unas especificaciones diferentes" and "usar un patron de diseño para estos para que se puedan modificar facilemnte": type registry in `domain/product-types.ts`, no per-type if/switch in the UI.
- S3: types: anillo, cadena, pulsera_manilla, candonga_arete (kept), dije, set_juego, reloj, otro, plus "Topos, Candongas, Tobilleras, Manilla tejidas, Broches".
- S4: "broche es un tipo nuevo (candado de oro) Tambien tipo riasa pero es solo una categoria": one category, clasp model `candado` | `reasa`.
- S5: "es una categoria no principal": `Principal` flag; menu and home mosaic show main categories only; secondary keeps its page and a footer link.
- S6: Strapi fields (additive only) and CMS mapper for Variantes, Dimensiones, Gemas, SKU, TipoJoya; variant price = Precio + PrecioAdicional; non-gold metals are not shown as gold; build validates with ProductSchema.

## Tasks
- T0 contract (schema, registry, withVariant): S1-S4, inline, done
- T1 product page + mocks: S1-S4, delegated, done
- T2 Strapi schema + generated types: S3-S6, delegated, done
- T3 CMS mapper: S6, delegated, done
- T4 main/secondary categories: S5, delegated, done

## Log
- L1 (2026-12-03): "Si dale con todas las fases usando varios subagentes en paralelo"
- Uncommitted earlier work (CMS i18n fix, incident) travels on this branch and is not part of these commits.
- Integrated: 59 tests, tsc, eslint, mock build (30 pages) pass. Commits on feature branch; T0+T1, T2, T3, T4 in that order.
- Deploy order: CMS before storefront with CMS_MOCK=false (getCategories requests Principal).
- Verifier blockers (repeated variant SKU, weight without metal) fixed with tests; 61 tests, tsc, eslint pass. Fix commit 15df2e8 plus a test commit. Native review declined by the user. Not pushed.
