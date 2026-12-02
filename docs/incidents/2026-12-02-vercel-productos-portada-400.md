# Incidente: Vercel build 400 en productos (`Invalid key Portada`)

| Campo         | Valor                                       |
| ------------- | ------------------------------------------- |
| **ID**        | `2026-12-02-vercel-productos-portada-400`   |
| **Estado**    | `fixed`                                     |
| **Área**      | `ecommerce`                                 |
| **Severidad** | `high`                                      |
| **Abierto**   | 2026-12-02                                  |
| **Cerrado**   | 2026-12-02                                  |

## Problema

`astro build` en Vercel (commit `7e348c6`, rama `main`) fallaba en `getStaticPaths` con
`Strapi responded with 400: Invalid key Portada`: el CMS de producción no tiene el esquema de
productos que el storefront espera (`Portada`, `Galeria`, ...). Los esquemas de producto aún no están definidos.

## Propuesta

Poner Strapi en standby: el storefront usa el catálogo mock (`CMS_MOCK`) hasta definir los esquemas.

## Cómo se arregló

- `astro.config.mjs`: `CMS_MOCK` por defecto `true`; el build ya no llama a Strapi.
- Cuando existan los esquemas y estén desplegados en el CMS: `CMS_MOCK=false` y reconectar el repositorio real.
- Verificar: `astro build` sin `CMS_MOCK` definido completa con 23 páginas y sin peticiones a Strapi.
