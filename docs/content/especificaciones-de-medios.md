# Especificaciones de imágenes, videos y contenido

Guía para editores (no técnicos) y desarrolladores. Describe cómo debe ser cada archivo que se sube al CMS y cómo lo muestra la tienda. Los números salen del código actual; donde una cifra deba coincidir con la ayuda del editor se indica con "Mantener sincronizado".

Estado del documento: 2026-12-09.

## 1. Reglas generales

| Tema | Regla |
|---|---|
| Imágenes | JPG, PNG o WebP. Se prefiere JPG de alta calidad (calidad 85 o más) o PNG para logos con transparencia. |
| Videos | MP4 con códec H.264 (AAC si lleva audio). Es el formato que reproducen todos los navegadores y teléfonos. |
| Orientación de la cámara | Grabar o exportar ya en la orientación final. No subir videos girados ni con barras negras. |
| Peso objetivo por imagen | Hasta 2 MB. Si es mayor funciona, pero la subida es lenta. |
| Peso objetivo por video | Hasta 20 MB (banner, reel) y 30 MB (producto). Cloudinary lo reduce al mostrarlo. |
| Texto alternativo | Escribirlo en la Biblioteca de medios (campo "Texto alternativo") al subir la imagen. Lo usan los lectores de pantalla y el SEO. Vacío = decorativa. |
| Texto dentro de la imagen | No. Ni precios, ni frases, ni logos de otras marcas. El texto va en los campos del CMS. |
| Fotos de terceros | No. Solo fotos y videos propios de Invictus o con permiso escrito. |
| Datos mock | Si un campo queda vacío, la tienda muestra una imagen de reserva neutra; no es una foto de marca. |

Fuente técnica: `apps/ecommerce/src/lib/media.ts`, `design/DESIGN.md` (principio 4 y sección 6).

### Lo que NO hay que hacer (lo hace la tienda)

| Automático | Cómo |
|---|---|
| Conversión de formato | `f_auto`: Cloudinary entrega WebP o AVIF según el navegador. |
| Compresión | `q_auto`: calidad ajustada sin pérdida visible. |
| Tamaños responsivos | `srcset` con varios anchos; el navegador descarga el que necesita. |
| Límite de ancho | `c_limit`: nunca agranda una imagen, solo la reduce. |
| Video liviano | `q_auto`, `vc_auto` y ancho máximo de 720 px. |
| Póster del video | Primer cuadro (`so_0`) como JPG de 720 px de ancho. |
| Carga diferida | Las imágenes fuera de pantalla se cargan al acercarse (`loading="lazy"`). |

Limitación: solo las URL de Cloudinary se optimizan. Los archivos locales de desarrollo (`/uploads`) se sirven tal cual.

## 2. Hero y banners

Dónde se sube: CMS, Global (tipo único), campo **Carrusel Banner** (componente repetible, máximo 8 slides). Orden = arrastrar y soltar.

Cómo se muestra: 0 slides usa el hero por defecto; 1 slide es un banner estático; 2 o más es un carrusel con avance automático cada 6 s, flechas al pasar el cursor y puntos abajo al centro. Se recomienda 3 o 4 slides (máximo 8).

| Campo en el CMS | Obligatorio | Detalle |
|---|---|---|
| Imagen (escritorio) | Sí | Imagen o video. Desde `md` (768 px) hacia arriba. |
| Imagen (móvil) | No | Imagen o video. Si falta, se recorta la de escritorio. |
| Título | No | Máx. 60 caracteres. Se muestra a 2 líneas como máximo. |
| Texto | No | Máx. 160 caracteres. |
| Texto del botón | No | Máx. 30 caracteres. Vacío = "Ver más". |
| Enlace | No | URL y casilla "abrir en pestaña nueva". Sin enlace no hay botón. |

Slide solo imagen: si no hay título, texto ni texto del botón, el slide no muestra botón ni textos y la imagen completa es el enlace (si hay URL).

### Medidas

| Dispositivo | Proporción | Altura en pantalla | Mínimo | Ideal |
|---|---|---|---|---|
| Escritorio (desde 768 px) | 16:9 horizontal | `min(72% del alto de pantalla, 680 px)`, mínimo 440 px; ancho completo | 1920 x 1080 px | 2400 x 1350 px |
| Móvil (menos de 768 px) | 4:5 vertical, alto fijo | Ancho completo con proporción 4:5, máximo 85% del alto de pantalla | 1080 x 1350 px | 1440 x 1800 px |

Recorte: la imagen cubre todo el espacio (`object-cover`) y se recorta al centro. En escritorio el alto es fijo y menor al 16:9 puro, así que se pierde un 10 a 25 % arriba y abajo según el monitor. En móvil el alto es siempre 4:5, sin importar la foto.

Zona segura: la joya y cualquier detalle importante deben quedar en el 60 % central de la imagen, lejos de los bordes. El título, texto y botón van sobre la foto, abajo a la izquierda, con un degradado oscuro inferior (en escritorio de unos 32 rem de alto, en móvil de 20 rem); dejar esa franja inferior libre de la joya o de fondo oscuro tranquilo.

Anchos generados automáticamente: escritorio 800, 1200, 1600 y 2400 px; móvil 400, 800 y 1200 px.

### Video en el banner

| Aspecto | Regla |
|---|---|
| Formato | MP4 H.264. Sin sonido (se reproduce silenciado). |
| Comportamiento | Reproducción automática, en bucle, sin controles. Con "reducir movimiento" activado en el dispositivo solo se ve el póster (primer cuadro). |
| Duración | 6 a 15 s, pensado para repetirse sin corte brusco. |
| Peso | Hasta 10 MB; ideal 3 a 6 MB. |
| Resolución | Se sirve a 720 px de ancho máximo. Subir 1080 px de ancho para tener margen. |
| Primer cuadro | Debe verse bien como foto fija: es el póster mientras carga. |
| Mezcla | Escritorio puede ser video y móvil imagen (o al revés); la tienda alterna por pantalla. |

Mantener sincronizado: la ayuda de "Imagen (escritorio)" e "Imagen (móvil)" en `apps/cms/src/editor-labels.ts` (constante `BANNER`) dice "Horizontal 16:9, mín. 1920 px" y "Vertical 4:5, mín. 1080 px".

Fuente técnica: `apps/ecommerce/src/components/landing/hero-banner.tsx`, `apps/ecommerce/src/lib/cms/banner-slides.ts`, `apps/cms/src/components/componentes/carrusel-de-banner.json`, `apps/cms/src/api/global/content-types/global/schema.json`.

### Lista de verificación: banner

| Revisar | Sí |
|---|---|
| Imagen de escritorio 16:9, mínimo 1920 px de ancho | [ ] |
| Imagen móvil 4:5 (opcional pero recomendada) | [ ] |
| Joya en el 60 % central, franja inferior libre | [ ] |
| Sin texto escrito dentro de la imagen | [ ] |
| Título hasta 60 y texto hasta 160 caracteres | [ ] |
| Botón hasta 30 caracteres y enlace correcto | [ ] |
| Texto alternativo escrito en la Biblioteca de medios | [ ] |
| Si es video: MP4, sin sonido, menos de 10 MB, primer cuadro bonito | [ ] |

## 3. Barra de anuncios

Dónde se sube: CMS, Global, campo **AnnouncementBar** (texto, localizado por idioma).

| Aspecto | Regla |
|---|---|
| Tipo | Solo texto, sin imagen ni video. |
| Largo | Máx. 160 caracteres; ideal menos de 90 para que quepa en una línea en móvil. |
| Vacío | Sin texto, la barra no se muestra. |
| Tono | Sobrio y en español neutro. Sin emojis, mayúsculas sostenidas ni urgencia ("¡Última oportunidad!"). |

El sitio se genera en cada publicación; el cambio se ve cuando termina el rebuild.

Fuente técnica: `apps/ecommerce/src/lib/cms/site-settings.ts` (`announcement`), schema de Global.

| Revisar | Sí |
|---|---|
| Menos de 160 caracteres (ideal 90) | [ ] |
| Sin emojis ni tono de urgencia | [ ] |
| Publicado en ambos idiomas si aplica | [ ] |

## 4. Categorías

Las categorías son fijas (no se administran en el CMS): Anillos, Cadenas, Pulseras, Tobilleras, Manillas, Aretes, Dijes, Broches y Otros. Sus imágenes viven en el repositorio, no en la Biblioteca de medios. Cambiarlas requiere un desarrollador.

| Aspecto | Regla |
|---|---|
| Ubicación | `apps/ecommerce/public/categories/<slug>-800.webp` y `<slug>-400.webp` |
| Formato | WebP, calidad 80 aprox. Pesos actuales 10 a 58 KB por archivo. |
| Tamaños | Dos versiones por categoría: 800 px y 400 px de ancho. Mismo nombre con sufijo `-800` y `-400`. |
| Proporción de origen | Cuadrada 1:1 (800 x 800 y 400 x 400). |
| Recorte | `object-cover`: la tarjeta grande de Cadenas (2x2 en escritorio) es cuadrada; en tableta es 21:9 y en móvil 16:10, así que la joya debe ir centrada con aire arriba y abajo. Las demás son cuadradas. |
| Fondo | Marfil o gris cálido liso (`--surface`), sin objetos distractores. |
| Texto | Ninguno: el nombre lo pone la tienda en una placa sobre la foto. |
| Categoría sin foto | Muestra una imagen mock de reserva (hoy Broches y Otros si faltan). |
| Imagen al compartir | La imagen de la categoría se usa como imagen social de su página. |

Cantidad: 9 tarjetas en el bento (1 grande y 8 pequeñas) y la página `/catalog` con todas.

Fuente técnica: `apps/ecommerce/src/features/product/domain/product-types.ts` (`CATEGORIES`), `apps/ecommerce/src/components/landing/category-mosaic.astro`, `design/DESIGN.md` sección "Bento de categorías".

| Revisar | Sí |
|---|---|
| Cuadrada, 800 x 800 px mínimo | [ ] |
| Archivos `<slug>-800.webp` y `<slug>-400.webp` | [ ] |
| Joya centrada con aire alrededor (se recorta en tarjeta grande) | [ ] |
| Fondo liso, sin texto | [ ] |

## 5. Productos

Dónde se sube: CMS, colección **Producto**.

| Campo en el CMS | Obligatorio | Acepta |
|---|---|---|
| Imágenes y videos (`Imagenes`) | Sí | Varios archivos: imágenes y videos. |
| Video (`Video`) | No | Un solo video, opcional. Se muestra en la galería. |
| Imágenes de esta variante (dentro de cada variante) | No | Varias imágenes por variante (talla, largo, color). |
| Nombre | Sí | 3 a 140 caracteres. |
| Descripción corta | No | Máx. 160 caracteres. |

### 5.1 Imágenes (galería, tarjeta y hover)

| Aspecto | Regla |
|---|---|
| Proporción | 4:5 vertical en todas partes (galería, tarjeta, miniaturas). |
| Tamaño mínimo | 1200 x 1500 px. |
| Tamaño ideal | 1600 x 2000 px. |
| Formato | JPG o PNG; no hace falta WebP. |
| Peso | Hasta 2 MB cada una. |
| Recorte | `object-cover` centrado. Todo lo que no esté en el centro puede recortarse si la foto no es 4:5. |
| Cantidad | De 3 a 6 por producto. Más de 8 vuelve lenta la galería. |

Orden de las imágenes (importante, se reordenan en el selector de archivos):

| Posición | Uso |
|---|---|
| 1.ª | Portada: se ve en tarjetas, listados, destacados y como primera foto de la ficha. Pieza sola sobre fondo liso. |
| 2.ª | Foto "en uso" (puesta en una persona): se ve al pasar el cursor sobre la tarjeta en escritorio. Si no hay segunda foto no hay efecto. |
| 3.ª en adelante | Detalles, otros ángulos, escala. Solo en la galería de la ficha. |

Variantes: cada variante (talla, largo, diámetro, opción) puede tener sus propias imágenes. Al elegir esa variante, la galería muestra las suyas; si no tiene, se usan las del producto.

Tamaños generados automáticamente: tarjeta 400, 800 y 1200 px de ancho (base 800); galería 400, 800 y 1200 px; miniaturas 160 px. En escritorio la galería ocupa unos 58 % del ancho de pantalla.

Zona segura: joya centrada, ocupando el 70 a 80 % del alto del cuadro, con margen parejo.

### 5.2 Video del producto

| Aspecto | Regla |
|---|---|
| Dónde | Campo **Video** (o un video dentro de "Imágenes y videos"). |
| Formato | MP4 H.264. Sonido opcional; arranca silenciado y el cliente lo activa. |
| Orientación | Vertical 9:16 recomendada (se ve completo en el reproductor ampliado). También se acepta horizontal: se muestra completo con fondo desenfocado a los lados. |
| Resolución | Mínimo 720 x 1280 px; ideal 1080 x 1920 px. Se sirve a 720 px de ancho. |
| Duración | 5 a 30 s. Ideal 10 a 15 s. |
| Peso | Hasta 30 MB; ideal menos de 15 MB. |
| Contenido | La pieza en movimiento (giro, brillo, puesta en la mano). Sin música con derechos de autor. |
| Póster | Primer cuadro del video: elegir uno nítido, con la joya visible. |
| Reproducción | Barra propia con pausa, sonido, volumen y pantalla ampliada. Se reproduce solo, en bucle, únicamente cuando es el elemento seleccionado y está visible. |

Un video subido dentro de "Imágenes y videos" también aparece en la galería, pero se recomienda usar el campo **Video**, que es el pensado para eso.

Mantener sincronizado: ayudas de `Imagenes` ("La primera es la portada y la segunda se ve al pasar el cursor") y `Video` en `apps/cms/src/editor-labels.ts` (constantes `PRODUCT`, `IMAGE_ORDER`).

Fuente técnica: `apps/ecommerce/src/features/product/components/product-gallery.tsx`, `product-card-image.tsx`, `product-video.tsx`, `apps/ecommerce/src/lib/media.ts`, `apps/cms/src/api/producto/content-types/producto/schema.json`.

### Lista de verificación: producto

| Revisar | Sí |
|---|---|
| 3 a 6 fotos 4:5, mínimo 1200 x 1500 px | [ ] |
| 1.ª foto: pieza sola, fondo liso, centrada | [ ] |
| 2.ª foto: pieza puesta (efecto al pasar el cursor) | [ ] |
| Fotos propias de cada variante si cambia el color o aspecto | [ ] |
| Sin texto, marcas de agua ni precios dentro de la foto | [ ] |
| Video opcional: MP4, 9:16, menos de 30 MB, 5 a 30 s | [ ] |
| Texto alternativo en la Biblioteca de medios | [ ] |

## 6. Reels

Dónde se sube: CMS, colección **Reel** (no se usa la API de Instagram ni de TikTok; se cargan a mano).

| Campo en el CMS | Obligatorio | Detalle |
|---|---|---|
| Video | Sí | Solo video. |
| Portada | Sí | Solo imagen. Sin portada o sin video, el reel no se muestra. |
| Texto | No | Máx. 2200 caracteres. Se muestra recortado abajo de la tarjeta en escritorio. |
| Enlace (`Url`) | No | Debe empezar con `https://` o `/`. Define a qué red pertenece (ver abajo). |
| Orden | No | Número entero desde 0; menor aparece primero. |
| Producto | No | Producto relacionado. Si no hay enlace, el reel lleva a la ficha de ese producto. |

Reglas de aparición:

| Tema | Regla |
|---|---|
| Panel por red | La landing tiene dos paneles: Instagram y TikTok. El reel va al panel según el dominio de su **Enlace** (`instagram.com` o `tiktok.com`). Sin enlace de red, no aparece en ningún panel. |
| Cantidad | 3 reels por red, en orden ascendente del campo Orden. Los demás se ignoran. Sugerido: tener 3 a 6 por red y rotar. |
| Destino del clic | El enlace del reel; si no hay, la ficha del producto; si tampoco, el perfil de Instagram. |

| Aspecto | Video | Portada |
|---|---|---|
| Proporción | 9:16 vertical (se recorta al centro con `object-cover`) | 9:16 vertical |
| Mínimo | 720 x 1280 px | 720 x 1280 px |
| Ideal | 1080 x 1920 px | 1080 x 1920 px |
| Formato | MP4 H.264 | JPG o PNG |
| Duración | 7 a 30 s | No aplica |
| Peso | Hasta 20 MB; ideal 5 a 10 MB | Hasta 500 KB |
| Sonido | Se reproduce silenciado | No aplica |

Comportamiento: en escritorio el video se reproduce al pasar el cursor o enfocar la tarjeta; en dispositivos táctiles se ve la portada y el toque abre el enlace. El video se descarga solo cuando se usa (`preload="none"`). Anchos automáticos de la portada: 400 y 800 px (la tarjeta es de unos 15 a 30 % del ancho de pantalla).

Zona segura: en 9:16 la parte inferior se cubre con un degradado y el pie de texto; dejar libre el 20 % inferior. Los bordes izquierdo y derecho pueden recortarse si el video no es exactamente 9:16.

Mantener sincronizado: ayudas de `REEL` en `apps/cms/src/editor-labels.ts`.

Fuente técnica: `apps/ecommerce/src/components/landing/reels.astro`, `apps/ecommerce/src/lib/reels.ts`, `apps/cms/src/api/reel/content-types/reel/schema.json`.

| Revisar | Sí |
|---|---|
| Video 9:16, MP4, menos de 20 MB | [ ] |
| Portada 9:16 nítida con la joya visible | [ ] |
| Enlace a la publicación real (instagram.com o tiktok.com) | [ ] |
| Orden asignado (0, 1, 2...) | [ ] |
| Máximo 3 por red visibles; publicar (no dejar en borrador) | [ ] |
| Sin música ni material de terceros | [ ] |

## 7. Redes sociales y logos

### Perfiles de redes

Dónde se sube: CMS, Global, campo **Redes sociales** (máximo 2: Instagram y TikTok).

| Campo | Obligatorio | Detalle |
|---|---|---|
| Red | Sí | Instagram o TikTok. |
| Usuario | Sí | Sin @, hasta 30 caracteres: letras, números, punto y guion bajo. Ej: `invictusjoyas`. |
| Nombre del perfil | No | Máx. 40 caracteres. |
| Biografía corta | No | Máx. 150 caracteres. |

La cifra de seguidores (Instagram + TikTok sumados) no sale del CMS: es un valor fijo en el código (`FOLLOWERS` en `apps/ecommerce/src/components/landing/reels.astro`), hoy "20,4 mil". Para cambiarla hay que editar ese valor. No se muestran publicaciones ni "me gusta". La foto del perfil no se carga: el círculo usa el isotipo de la marca.

Íconos de red (Instagram y TikTok): planos, de un solo color, dibujados en el código (`apps/ecommerce/src/components/landing/social-glyph.astro`). Toman el color del texto, así que siguen el tema claro u oscuro. No se suben archivos.

### Logos de marca

Dónde se sube: CMS, Global, campo **Marca**.

| Campo | Obligatorio | Formato y medidas |
|---|---|---|
| Imagotipo | Sí | Logo con texto. PNG con fondo transparente o SVG. Horizontal, alto mínimo 200 px (se muestra a 56 px de alto, ancho automático, sin recorte). |
| Isotipo | No | Símbolo solo. PNG transparente, cuadrado, 512 x 512 px mínimo. Se usa en el perfil social y como identidad compacta. |

Fuente técnica: `apps/cms/src/components/componentes/red-social.json`, `marca.json`, `apps/ecommerce/src/components/global/nav/nav-brand.tsx`, `apps/ecommerce/src/components/landing/reels.astro`.

| Revisar | Sí |
|---|---|
| Usuario sin @ y en minúsculas | [ ] |
| Biografía de máximo 150 caracteres | [ ] |
| Imagotipo PNG transparente (o SVG), buen contraste sobre marfil | [ ] |
| Isotipo cuadrado 512 px | [ ] |

## 8. SEO e imagen al compartir (Open Graph)

Dónde se sube: textos en CMS, Global, componente **Metadatos**. La imagen para compartir hoy se define en código (`BaseHead`), no en el CMS.

| Campo | Obligatorio | Límite |
|---|---|---|
| Título corto | Sí | 3 a 40 caracteres |
| Título largo | Sí | 10 a 70 caracteres |
| Descripción | Sí | 50 a 160 caracteres |

Imagen para compartir (WhatsApp, Facebook, X, Instagram):

| Aspecto | Regla |
|---|---|
| Proporción | 1.91:1 (1200 x 630 px declarado en el código). |
| Mínimo | 1200 x 630 px. |
| Formato | JPG o PNG. Peso hasta 300 KB (WhatsApp rechaza archivos muy pesados). |
| Zona segura | Contenido importante en el 80 % central; las redes recortan bordes. |
| Texto | Logo con fondo liso es aceptable; evitar frases. |
| Valor por defecto | Una imagen de marca en Cloudinary (`base-head.astro`). Las categorías usan su imagen propia. |

Cambiar la imagen por defecto requiere un desarrollador: propiedad `image` de `apps/ecommerce/src/components/base-head.astro`.

| Revisar | Sí |
|---|---|
| Título largo hasta 70, descripción 50 a 160 caracteres | [ ] |
| Imagen social 1200 x 630 px, menos de 300 KB | [ ] |
| Previsualizar el enlace en WhatsApp tras publicar | [ ] |

## 9. Cantidades visibles (resumen)

| Elemento | Cantidad en pantalla | Fuente |
|---|---|---|
| Slides de banner | 1 a 8 (recomendado 3 o 4) | Schema Global (`max: 8`) |
| Destacados en la landing | 8 (productos marcados "Destacado" primero, luego los demás) | `featured-products.astro` |
| Reels | 3 por red, 2 redes | `reels.astro` |
| Redes sociales | 2 | Schema Global (`max: 2`) |
| Categorías | 9 fijas | `product-types.ts` |
| Fotos por producto | 3 a 6 recomendadas | Criterio editorial |

## 10. Guía fotográfica de la marca

Basada en `design/DESIGN.md`: "joyero de confianza", marfil cálido, la foto manda, el dorado acompaña.

| Tema | Debe | No debe |
|---|---|---|
| Fondo | Liso, marfil o gris cálido (como `--surface`); neutro en tarjetas | Estampados, madera, flores, objetos de utilería |
| Luz | Suave y difusa, que muestre el brillo y el color real del oro 18K | Flash directo, sombras duras, filtros que cambien el tono del oro |
| Encuadre | Pieza centrada, 70 a 80 % del cuadro, margen parejo | Joya pegada al borde (se recorta) |
| Enfoque | Nítido en la joya y en el detalle (grabados, ley) | Fotos movidas o con grano |
| Foto en uso | 2.ª imagen de cada producto, natural y sobria | Rostros de terceros sin permiso, poses forzadas |
| Coherencia | Misma luz y fondo entre piezas de una colección | Mezclar fotos oscuras y claras en el mismo listado |
| Texto | Ninguno dentro de la imagen | Precios, descuentos, marcas de agua, logos de terceros |
| Procedencia | Fotos y videos propios o con permiso | Imágenes de otras joyerías o bancos de imágenes sin licencia |
| Tono general | Calma y confianza; el dorado solo como acento | Urgencia, descuentos gritados, emojis (DESIGN.md sección 7) |

## 11. Resumen de medidas (hoja rápida)

| Superficie | Campo en el CMS | Proporción | Mínimo | Ideal | Formato | Peso objetivo |
|---|---|---|---|---|---|---|
| Banner escritorio | Global > Carrusel Banner > Imagen | 16:9 | 1920 x 1080 | 2400 x 1350 | JPG o MP4 | 2 MB / 10 MB |
| Banner móvil | Global > Carrusel Banner > Imagen (móvil) | 4:5 | 1080 x 1350 | 1440 x 1800 | JPG o MP4 | 2 MB / 10 MB |
| Categoría | Repositorio `public/categories` | 1:1 | 800 x 800 | 800 x 800 | WebP | menos de 60 KB |
| Producto (foto) | Producto > Imágenes y videos | 4:5 | 1200 x 1500 | 1600 x 2000 | JPG o PNG | 2 MB |
| Producto (video) | Producto > Video | 9:16 | 720 x 1280 | 1080 x 1920 | MP4 | 30 MB |
| Reel (video) | Reel > Video | 9:16 | 720 x 1280 | 1080 x 1920 | MP4 | 20 MB |
| Reel (portada) | Reel > Portada | 9:16 | 720 x 1280 | 1080 x 1920 | JPG o PNG | 500 KB |
| Imagotipo | Global > Marca > Imagotipo | libre, horizontal | alto 200 px | alto 400 px | PNG o SVG | 200 KB |
| Isotipo | Global > Marca > Isotipo | 1:1 | 512 x 512 | 1024 x 1024 | PNG | 200 KB |
| Imagen social | Código (`base-head.astro`) | 1.91:1 | 1200 x 630 | 1200 x 630 | JPG o PNG | 300 KB |

Los pesos y mínimos son metas editoriales recomendadas; el CMS solo impone los tipos de archivo (imagen o video) y los límites de texto indicados arriba.
