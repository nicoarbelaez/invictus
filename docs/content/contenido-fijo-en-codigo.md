# Contenido fijo en el código y datos locales

Qué vive dentro del repositorio (y por lo tanto viaja en cada commit) y qué es solo local (y está ignorado por git). Fuente: revisión del código el 2026-12-09.

## 1. Imágenes que SÍ van al commit (fijas en el repo)

| Imagen | Dónde | Quién la usa | Cómo se cambia |
|---|---|---|---|
| Fotos de categorías (`<slug>-800.webp` y `-400.webp`, 9 categorías) | `apps/ecommerce/public/categories/` | Bento de la landing y imagen al compartir cada categoría | Reemplazar el archivo (misma proporción 4:5) y hacer deploy. Los nombres se declaran en `product-types.ts` (`CATEGORIES`) |
| Íconos oficiales de Instagram y TikTok (48 y 96 px) | `apps/ecommerce/public/brand/` | Sección "Síguenos" y footer | No se tocan: son los kits oficiales de cada marca, sin recolorear |
| Favicons, `icon.svg` (lobo), `manifest.webmanifest` | `apps/ecommerce/public/` | Pestaña del navegador, avatar de perfiles, logo de "Otros" | Reemplazar el archivo |
| Placeholders `piece-1..4.svg` | `apps/ecommerce/public/mock/` | Tiles sin foto, hero de respaldo, reels de prueba | Son temporales: reemplazar por fotos reales |
| Guías de talla `size-guide-*.svg` (anillos, aretes, cadenas, dijes, pulseras) | `apps/ecommerce/public/mock/` | Diálogo "Guía de tallas" | Son ilustraciones de prueba: reemplazar por las definitivas (`features/product/size-guides.ts`) |
| Logo de texto | URL de Cloudinary escrita en `lib/cms/site-settings.ts` (`FALLBACK.logoUrl`) | Respaldo cuando el CMS no responde | El logo normal sale de Global > Marca en el CMS |

## 2. Imágenes y videos que NO van al commit (ignorados)

| Qué | Dónde | Por qué está ignorado |
|---|---|---|
| Fotos y videos subidos al CMS en desarrollo (productos, banners, reels) | `apps/cms/public/uploads/` | Se regeneran con el seed. En producción viven en Cloudinary |
| Descargas de TikTok e Instagram, `products.json`, `reels.json`, fotogramas | `apps/cms/.tmp/` | Material de trabajo local |
| Cookies, token del storefront | `apps/cms/.tmp/` | Secretos |
| Fotos y archivos personales para el asistente (broches, zip de Instagram, capturas) | `temp/` | Archivos locales de trabajo |
| Capturas de referencias de diseño (`*.png`) | `design/references/**` | Pesadas y regenerables. Solo se versionan los `analysis.md` |
| `.env`, `.env.*` | `apps/*/` | Credenciales |
| Memoria local de agentes | `**/.claude/agent-memory/` | Preferencias locales de la herramienta |

## 3. Datos hardcodeados en el código (no se editan desde el CMS)

| Dato | Archivo | Nota |
|---|---|---|
| Las 9 categorías: slug, nombre, cuáles son principales, imagen | `features/product/domain/product-types.ts` | Fijas a propósito: agregar una implica tocar también el enum `Tipo` del CMS |
| Tipos de producto y a qué categoría pertenecen | `features/product/domain/product-types.ts` | Deben coincidir con el enum `Tipo` del CMS (`apps/cms/.../producto/schema.json`) |
| Teléfono y número de WhatsApp (`+57 317 304 5568`) | `config/site.ts` | Usado en footer, burbuja de WhatsApp y datos estructurados |
| Ciudad, región, país, idioma del CMS | `config/site.ts` | Cali, Valle del Cauca, Colombia, `es` |
| Dominio de cada entorno (`SITE_URL`) | `apps/ecommerce/.env` en local; variable o build arg en cada deploy (ver `.env.example`) | Ya no está en el código: canonical, sitemap, datos estructurados y links del pedido de WhatsApp usan el dominio del entorno. Es obligatorio y debe ser una URL http(s) |
| Usuario de Instagram (`invictusjoyas`) | `lib/reels.ts` | Solo como enlace de respaldo de un reel sin Url. Las redes de los datos estructurados salen de Global > Redes sociales |
| Horario de atención | `components/global/footer.astro` | Lunes a viernes 9:00 a 18:00, sábados 9:00 a 13:00 |
| Textos de Envíos, Oro 18K certificado, "Compramos tu oro" y el hero de respaldo | `components/landing/*.astro`, `pages/compramos-tu-oro.astro` | Copy escrito en el código |
| Textos de respaldo del sitio y de los perfiles sociales (se usan solo si el CMS no responde) | `lib/cms/site-settings.ts` | Nombre, descripción SEO, barra de anuncios, bio de Instagram y TikTok |

## 4. Pendientes: contenido de prueba que no debería llegar a producción

1. **Reseñas inventadas.** `components/landing/reviews.astro` define `MOCK_REVIEWS` con tres clientes que no existen ("Laura M.", "Andrés R.", "Carolina G."). `DESIGN.md` pide mostrar solo pruebas reales. Dos de ellas enlazan a productos que ya no existen (`cadena-rolo-rosa`, `anillo-solitario-clasico`). Reemplazar por reseñas reales o quitar la sección.
2. **Placeholders y guías de talla en `public/mock/`** (sección 1).
3. **Hero de respaldo** con el círculo dorado decorativo (`components/landing/hero.astro`): solo se ve si no hay banners cargados.
4. **Productos de prueba del seed** (`tt-` e `ig-`): precios y pesos son inventados. El seed solo corre contra una base local.
5. **Categorías Tobilleras, Broches y Otros sin piezas**: la página muestra "Aún no hay piezas en esta categoría" hasta que se carguen productos con ese tipo.
6. **Banners del hero generados con IA (borradores).** Los 3 banners de prueba (cadena, aretes y colección) los generó Z Image y no muestran piezas reales de Invictus. Viven solo en local (`apps/cms/.tmp/social/banners/`, ignorado por git) y en la base de desarrollo. Reemplazar por fotografía de la marca antes de publicar, subiéndola desde el CMS en Global > Carrusel de banners (ver `especificaciones-de-medios.md`).
