# Catalog rebuild: final design (after challenge)

No plugins, no admin React code, no shared package. Nothing is migrated.

## CMS data model (apps/cms/src)
- Delete `api/categoria`, `components/joyeria/*`, product `Metadatos`. Keep `global`, `componentes/*`.
- `api::producto.producto` keeps its UID. Draft and publish on. NOT localized (only `global` stays i18n).
- Fields in form order:
  - `Tipo`: enumeration, required, NO default. Values are the registry labels: Anillo, Cadena, Pulsera, Tobillera, Manilla tejida, Topos, Candongas, Aretes, Dije, Broche, Set, Reloj, Otro. These labels are stored data.
  - `Nombre` (required, 3-140), `Slug` (uid from Nombre), `Descripcion` (text, required), `DescripcionCorta` (max 160)
  - `Imagenes` (multiple media, images/videos, required; first = cover, second = hover)
  - `Precio` (biginteger, required, min 1), `Descuento` (integer 0-90, percent), `Stock` (integer min 0, optional; empty = not tracked), `Referencia` (string)
  - `Material`: Oro 18K, Oro 14K, Oro 10K, Oro 24K, Oro laminado, Plata, Platino, Acero
  - `ColorMetal`: Amarillo, Blanco, Rosa (shown only for gold materials)
  - `PesoGramos`, `Piedra` (component `catalogo.piedra`: Piedra enum, Corte, Color, Quilates, Cantidad)
  - 14 spec fields, one per FieldKey: TallaAnillo, DiametroInternoMm, LargoCm, DiametroMm, AnchoMm, AltoMm, GrosorMm, ArgollaMm, Tejido (enum), Broche (enum incl. Candado, Reasa), Cierre (enum), MaterialHilo, ColorHilo, Ajustable. Each visible only for the types listing that key in PRODUCT_TYPES.
  - Six repeatable variant lists, each visible only for its types:
    VariantesTalla (anillo); VariantesLargo (cadena, pulsera_manilla, tobillera); VariantesManilla (manilla_tejida); VariantesDiametro (topo, candonga, candonga_arete); VariantesAlto (dije, broche); Opciones (set_juego, reloj, otro)
  - `Certificado` (string), `GarantiaMeses` (integer), `Destacado`, `Nuevo` (boolean)
- Conditions are hand written JSON logic: `"conditions": {"visible": {"in": [{"var": "Tipo"}, ["Cadena", "Pulsera"]]}}`. The second argument must always be an array. Do not edit Producto in the Content-Type Builder.
- Variant components `catalogo.variante-{talla,largo,manilla,diametro,alto,opcion}`. Common: `Nombre` (optional; required only in opcion), `Referencia` (optional), `Precio` (final price, optional), `Stock` (optional), `Activa` (boolean default true), `PesoGramos`, `ColorMetal`, `Imagenes` (multiple media, the variant's own).
  Family fields: talla: `Talla` (required, 3-14), `DiametroInternoMm`; largo: `LargoCm` (required); manilla: `LargoCm` (required), `ColorHilo`; diametro: `DiametroMm` (required); alto: `AltoMm` (required), `AnchoMm`; opcion: none.
- Variant id = `Referencia` or slug of `Nombre`; empty Nombre is derived from the measure ("Talla 7", "45 cm").

## Boot code (apps/cms/src/index.ts, new editor-labels.ts)
- `register`: `strapi.documents.use` for producto. On create/update check `ctx.params.data`, ONLY the variant list of the current Tipo, for repeated variant ids; throw `errors.ValidationError` in Spanish (declare `@strapi/utils` 5.65.0). Stale hidden lists must never block. After a successful (`await next()`) publish/unpublish/delete of producto or global, trigger redeploy. Replaces the db lifecycles block. Keep the cooldown and DEPLOY_PROVIDER guard.
- `bootstrap`: keep ensureContentLocales; en->es migration only for global; delete product/category translation-copy loops.
- applyEditorLabels: READ the Content Manager config, change only edit label/description and component mainField (variant rows titled by their measure), write it back, awaited. Spanish. Descriptions must say: product-level selector measure "Solo si no hay variantes"; image order (first cover, second hover; reorder in the asset picker); Slug "Se genera solo; cambiarlo rompe enlaces".

## Categories
Hardcoded in the registry: anillos, cadenas, pulseras, tobilleras, manillas, aretes (topo, candonga, candonga_arete), dijes, broches (secondary), otros (secondary: set_juego, reloj, otro). One `categoryOf(type)` used by mapper and mocks. `getCategories()` returns the constant in both repositories; `getProductsByCategory` filters `Tipo $in` labels.

## Storefront
- Mapper rewritten for the flat schema; reads ONLY the current Tipo's variant list; ignores variant color on non-gold; Descuento/100; Stock null = not tracked; keeps hover/video extras and validate().
- Selected variant lives in ProductCardProvider so the gallery shows `withVariant(product, selected).images`; gallery returns to the first image when images change. No file renames.
- Remove categoria from CMS client.
- Drift test (ecommerce reads CMS JSON): Tipo enum = registry labels; each field condition = types declaring it; each variant list condition; every type in exactly one list; every `in` has an array.
- scripts/generate-cms-types.js hardcodes component interfaces: edit them.

## Deploy runbook (not executed)
Backup (`strapi export`), keep DEPLOY_PROVIDER off, deploy CMS (old product fields are lost), delete old products, re-create, then deploy storefront from the same commit.
