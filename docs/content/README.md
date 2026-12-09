# Contenido del sitio

Guías para quien sube fotos, videos y textos al CMS (Strapi) de Invictus.

| Documento | Para qué sirve |
|---|---|
| [especificaciones-de-medios.md](especificaciones-de-medios.md) | Tamaños, proporciones, formatos, pesos y límites de texto de cada imagen y video de la tienda (banners, categorías, productos, reels, redes, SEO). Incluye una lista de verificación por sección. |

Regla de oro: sube siempre el archivo original en buena calidad. La tienda lo optimiza sola (Cloudinary); no hace falta comprimir, redimensionar ni convertir a WebP a mano.

Si cambias un límite en el CMS o en el código, actualiza también `apps/cms/src/editor-labels.ts` (ayudas que ve el editor) y el documento de especificaciones.

- [Contenido fijo en el código y datos locales](contenido-fijo-en-codigo.md): qué imágenes y datos viajan en el commit y cuáles son solo locales.
