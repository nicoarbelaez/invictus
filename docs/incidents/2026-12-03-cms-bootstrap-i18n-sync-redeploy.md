# Incidente: el sync i18n del arranque republica `en` y dispara el redeploy

| Campo         | Valor                                         |
| ------------- | --------------------------------------------- |
| **ID**        | `2026-12-03-cms-bootstrap-i18n-sync-redeploy` |
| **Estado**    | `fixed`                                       |
| **Área**      | `cms`                                         |
| **Severidad** | `medium`                                      |
| **Abierto**   | 2026-12-03                                    |
| **Cerrado**   | 2026-12-03                                    |

## Problema

Observado al probar Strapi 5.65.0 con una base desechable: tras publicar una categoría en `es` y reiniciar el contenedor, el log muestra `[i18n] Synced Spanish text to en for 1 api::categoria.categoria document(s)` y el hook de redeploy se ejecuta durante el arranque (falló solo porque no había variables `DOKPLOY_*`).

Por lectura de `apps/cms/src/index.ts` (código anterior a la subida): `syncSpanishContentToEsAndEn` corre en cada `bootstrap`, así que cada arranque con contenido publicado:

- puede disparar un redeploy del storefront;
- sobrescribe los campos localizados en `en` con el texto en `es`, incluidas traducciones reales si existieran.

## Propuesta

Convertir el sync en una operación de una sola vez, o crear `en` solo cuando no exista. Decidir antes de cargar traducciones al inglés.

## Cómo se arregló

- `syncSpanishContentToEsAndEn` solo crea `en` cuando el documento no tiene versión en ese idioma; una existente no se actualiza ni se publica.
- Archivo: `apps/cms/src/index.ts` (rama `feat/product-variants`).
- Verificar: publicar una categoría, reiniciar dos veces; el segundo arranque no debe registrar `[i18n] Synced` ni disparar el redeploy.
- Limitación: lo sobrescrito en arranques anteriores no se recupera. `migrateEntriesFromEnToEs` sigue moviendo a `es` las entradas que existan solo en `en`.

