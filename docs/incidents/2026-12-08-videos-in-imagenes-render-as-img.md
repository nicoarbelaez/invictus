# Incidente: videos subidos en Imagenes se renderizan como `<img>` roto

| Campo         | Valor                                         |
| ------------- | --------------------------------------------- |
| **ID**        | `2026-12-08-videos-in-imagenes-render-as-img` |
| **Estado**    | `open`                                        |
| **Área**      | `ecommerce`                                   |
| **Severidad** | `low`                                         |
| **Abierto**   | 2026-12-08                                    |
| **Cerrado**   | —                                             |

## Problema

El campo `Imagenes` de `producto` acepta videos. `cms.repository.ts` marca `isVideo` / `hoverIsVideo` en cada imagen, pero ningún componente (`ProductCardImage`, galería de la ficha) los lee, así que un video subido ahí se pinta como un `<img>` roto en la tarjeta y en la ficha.

## Propuesta

- Corto plazo: usar el campo nuevo `Video` del producto (se muestra como último slide de la galería) y no subir videos a `Imagenes`.
- Definitivo: renderizar `<video muted playsinline>` cuando `isVideo` / `hoverIsVideo` sea verdadero, o filtrar los videos fuera de `Imagenes` en `mapImages` y restringir `allowedTypes` del campo a imágenes en el CMS.
- Archivos: `apps/ecommerce/src/features/product/repository/cms.repository.ts`, `components/ProductCardImage.tsx`, `components/product-gallery.tsx`.
