# DESIGN.md — Invictus

Sistema de diseño del storefront (`apps/ecommerce`). Fuente de verdad para cualquier agente o persona que construya UI. Cada decisión cita la entrevista (E#) o una referencia de `design/references/SYNTHESIS.md` (N = Napoleone, EG = Essential Gold, VIP = VIP Joyería 18K, PR = Platería Ramírez).

## 1. Contexto (entrevista 2026-12-02)

- **E1 — Negocio:** compra y venta de oro. El e-commerce **solo vende** joyería en oro 18K, gama media-alta. Precio siempre visible.
- **E2 — Compra de oro:** página pequeña "Compramos tu oro" que explica el proceso y cierra por WhatsApp. **Sin precio del gramo ni calculadora.**
- **E3 — Dirección visual:** "Joyero de confianza": marfil cálido, serif sobria en títulos, sans para datos, un solo dorado de acento, CTA oscuro.
- **E4 — Conversión:** carrito → WhatsApp. CTA principal "Añadir a la bolsa" (antes "Añadir al carrito"; 2026-12-13 la interfaz dice "bolsa" / "Mi bolsa", las rutas siguen en `/cart`); secundario "Preguntar por WhatsApp". El carrito arma un único mensaje con piezas, variantes, precios y URLs (reutiliza el checkout existente).
- **E5 — Confianza real:** garantía/certificado 18K, envíos a domicilio, envío nacional e internacional, reseñas de clientes. **No hay local físico**: no diseñar secciones de tienda, mapa ni "cómo llegar".

## 2. Principios

1. **El dato es el lujo.** Peso, ley y precio son protagonistas, en sans tabular y legibles. Quien compra o vende oro piensa en gramos (N).
2. **Una acción por pantalla.** Nunca dos CTA del mismo peso compitiendo (anti-patrón VIP/N).
3. **Calma, no urgencia.** Sin cuentas regresivas, "N personas viendo", descuentos rojos ni emojis (anti-patrón VIP). Un descuento se muestra con un solo badge neutro.
4. **La foto manda, el dorado acompaña.** El dorado de marca es acento (líneas, íconos, detalles), nunca fondo de bloques grandes ni color de texto de cuerpo.
5. **Confianza visible, nunca inventada.** Solo se muestran pruebas reales (E5).

## 3. Tokens

### Color

| Token | Valor | Uso |
|---|---|---|
| `--background` | `#F7F3EC` | Fondo general (marfil) |
| `--surface` | `#FFFFFF` | Fondo de imagen de producto, drawers, inputs |
| `--foreground` | `#1C1A17` | Texto principal, CTA principal (fondo) |
| `--muted-foreground` | `#6B645A` | Texto secundario, metadatos |
| `--border` | `#E4DDD0` | Divisores, bordes de inputs y tarjetas |
| `--gold` | `#A8833A` | Dorado de **interfaz** (utilidad `text-gold`, `decoration-gold`, `--ring`): líneas, íconos, subrayados, foco. Es la versión oscurecida del dorado de marca `#C29B40` (branding/README): 3,2:1 sobre marfil frente a 2,4:1. `#C29B40` solo en logo e impresos (decisión 2026-12-13). **No usar en texto menor a 24 px.** Nunca con opacidad en el foco (`ring-ring/50` = 1,7:1) |
| `--primary-foreground` | `#F7F3EC` | Texto sobre CTA oscuro |
| `--destructive` | `#9B2C2C` | Solo errores de formulario. Nunca para promociones |

### Tema oscuro (2026-12-13)

Opcional, con la paleta del manual (`branding/README.md`). Tokens en `.dark` de `global.css`; nada de colores sueltos en componentes, salvo los overlays sobre fotos y video (blanco y negro fijos).

| Token | Valor | Contraste |
|---|---|---|
| `--background` | `#14110F` (negro cálido) | Página |
| `--surface`, `--card`, `--popover` | `#1E1A17` | Paneles e inputs |
| `--muted`, `--secondary`, `--accent` | `#26211D` | Footer, chips, hover |
| `--foreground` | `#F5F3EF` (hueso) | 17:1 sobre la página |
| `--muted-foreground` | `#A89F92` | 7,2:1 página, 6,1:1 sobre `--muted` |
| `--gold`, `--ring`, `--primary` | `#C29B40` (oro de marca) | 7,2:1: el CTA es dorado con texto `#14110F` |
| `--border` / `--input` | `#3A332C` / `#4A4239` | Divisores |
| `--destructive` | `#E5877B` | 7,2:1 |

- **Cómo se elige:** `?theme=dark` o `?theme=light` en la URL (solo esa carga, no se guarda) > el switch del footer (`localStorage` `invictus-theme`) > claro. Un script inline en `base-head.astro` pone `.dark` en `<html>` antes de pintar; el switch nunca cambia la URL.
- **Logos:** en oscuro, las versiones `-color-oscuro` del manual (`logotipo-oscuro.svg`, `imagotipo-horizontal-oscuro.svg`), nunca el logo recoloreado. Van como segunda `<img>` `hidden dark:block` con `loading="lazy"`: el tema claro no las descarga.
- **Texto sobre fotos y video:** `ink` (`#14110F`) y `paper` (`#F5F3EF`), colores fijos que no cambian con el tema (scrim del hero, reels).
- Franja de anuncio: carbón en claro, dorado con texto `ink` en oscuro.
- **Burbuja de WhatsApp** (2026-12-13): colores del CTA (`bg-primary`/`text-primary-foreground`): carbón con ícono marfil en claro, dorado con ícono negro en oscuro; sin el verde `#25D366`, la forma del ícono basta para reconocerla. Entra a 1 s con fundido (nada con movimiento reducido), se oculta con un panel abierto (`body[data-scroll-locked]`) y mientras se ve el enlace de WhatsApp del footer (`inert` para sacarla del tab). Pruebas: `e2e/whatsapp-bubble.spec.ts` (contraste no textual 3:1 en ambos temas, área de 56 px, ocultamientos).
- Verificación: `e2e/theme.spec.ts` corre axe (WCAG 2.2 AA, contraste incluido) en todas las páginas, en los dos temas y en los tres anchos.

### Tipografía

- **Display (h1, h2, títulos de sección):** serif variable `Cormorant Garamond` vía `@fontsource-variable/cormorant-garamond`, solo subset latin, peso 500 (`font-medium`). Se usa **solo en tamaños de 22 px o más**; por debajo (títulos de tarjeta, diálogos, drawers, enlaces del menú móvil, etiquetas de categoría pequeñas) se usa Geist `font-medium`, porque la Cormorant es frágil en tamaños chicos. Excepción aprobada a la regla "Una familia tipográfica" de AGENTS.md (E6). Se aplica con el token `font-heading`. Marcellus existe únicamente dentro del logo (no se carga como fuente web).
- **Texto y datos:** `Geist Variable` (ya instalada), con `tnum` para precios y gramos.

| Rol | Fuente | Tamaño desktop / móvil | Peso |
|---|---|---|---|
| h1 hero | Display | 56 / 36 | 500 |
| h2 sección | Display | 36 / 28 | 500 |
| h1 ficha | Display | 32 / 26 | 500 |
| Nombre en tarjeta | Geist | 15 / 14 | 500 |
| Metadatos (peso · ley) | Geist | 13 / 13 | 400, `--muted-foreground` |
| Precio tarjeta | Geist | 16 / 15 | 600, tabular |
| Precio ficha | Geist | 24 / 22 | 600, tabular |
| Cuerpo | Geist | 16 / 15 | 400, interlineado 1.6 |
| Nav | Geist | 14 | 500, sin mayúsculas forzadas |

Mínimo absoluto: 12 px (nunca el menú de 12 px en mayúsculas de VIP).

**Tokens de rol** (`global.css`, `@utility`). En componentes nunca `text-[Npx]` para títulos (decisión 2026-12-13):

| Utilidad | Uso | Móvil / desktop |
|---|---|---|
| `type-hero` | h1 del hero de inicio y "Compramos tu oro" | 36 / 56 |
| `type-page` | h1 de catálogo, categoría, búsqueda, favoritos, carrito, 404 | 28 / 40 |
| `type-section` | h2 de sección | 28 / 36 |
| `type-product` | h1 de ficha | 26 / 32 |
| `type-label` | títulos de la franja de confianza y placa de las categorías | 22 / 28 |
| `type-price` | precio grande (total de la bolsa, ficha); Geist 600 tabular, no Cormorant | 22 / 24 |

Todas: `font-heading font-medium leading-tight`. Por debajo de 22 px, Geist `font-medium`.

### Espaciado, forma y movimiento

- Escala base 4 px (Tailwind por defecto).
- Contenedor `max-w-7xl` (1280 px), padding lateral 24 px desktop / 16 px móvil.
- Separación vertical entre secciones: 96 px desktop / 56 px móvil.
- **Botones:** `rounded-full` (convención EG/VIP), alto 48 px, padding horizontal 28 px.
- **Imágenes y tarjetas:** radio 0, miniaturas incluidas (`ProductThumbnail` es `rounded-none` por defecto). Única excepción: el círculo de 32 px de la variante `media` del chip.
- **Foco (único):** controles (botones, chips, enlaces, tiles) usan la utilidad `focus-ring` = anillo 2 px `--ring` con offset 2 px `--background`. Campos de texto (`input`, `input-group`, `select`, `textarea`): borde `--foreground` de 1 px, sin anillo. Sobre video o foto oscura: `outline-white`. No usar `ring-3` ni `ring-ring/50`.
- **Inputs:** radio 8 px, borde `--border`, fondo `--surface`.
- **Movimiento:** solo hover (cambio a segunda imagen 250 ms ease-out, subrayado dorado en enlaces) y apertura de drawers. Sin animaciones de entrada por scroll. Respetar `prefers-reduced-motion`.

## 4. Layout del inicio (orden)

1. **Barra de anuncio** (36 px): un solo mensaje estático, "Envíos a todo Colombia y al exterior" (E5, VIP sin el carrusel).
2. **Header** (72 px, fondo marfil, borde inferior `--border`; rediseño 2026-12-13): grilla de 3 columnas (2026-12-13: logo centrado, mismo tamaño 142 px): a la izquierda "Joyas" y "Servicios" (NavigationMenu de shadcn, `viewport={false}`: tarjeta compacta marfil bajo su botón, no panel a todo el ancho; decisión del usuario 2026-12-13) y el enlace "Sobre nosotros"; al centro el logo; a la derecha búsqueda, favoritos y carrito. Tarjeta Joyas: las 9 categorías en dos columnas (Cormorant `text-lg`) + "Ver todas las joyas" y una sola foto 4:5 de 160 px que cambia con la categoría en hover (400w/800w, se carga al abrir). Panel Servicios: lista de `SERVICES` (`nav/nav-links.ts`) con descripción. Abierto o página actual: subrayado dorado, sin pastilla. Sticky al subir el scroll. Móvil: hamburguesa + búsqueda, logo centrado, carrito. Menú lateral: cabecera con el imagotipo (lobo + INVICTUS JOYERÍA, `/brand/imagotipo-horizontal.svg`, 164 × 69 px, elegido entre 140, 164 y 188: el texto (~100 px) queda apenas por debajo del logo de la barra móvil (115 px) y respeta el mínimo de 140 px del manual; se carga al abrir); acordeón de shadcn (single) con Joyas abierto al abrir, que se cierra de forma normal; abrir otra sección cierra la anterior. Filas sueltas: "Favoritos" (con el contador) y "Sobre nosotros". Abajo, solo el botón Carrito. Header: se esconde al bajar con una transición CSS (sin framer-motion).
3. **Hero:** dos columnas (texto 5/12, foto 7/12). Título display, una línea de apoyo, **un** CTA "Ver colección". Móvil (2026-12-09, feedback del usuario: el alto variaba según la imagen y dejaba un vacío enorme): alto fijo `aspect-4/5` (máx. 85svh) para todos los slides, el texto va SOBRE la foto con scrim inferior (título, texto, CTA pill marfil sin ancho completo), puntos siempre abajo al centro bajo el CTA. El slide acepta imagen o video (mp4 en bucle, sin sonido, sin controles; con movimiento reducido solo se ve el póster).
4. **Categorías (bento y riel, 2026-12-13):** ver §5 "Bento de categorías". Sin título visible. Bento de 3 (Cadenas, Anillos, Aretes) + riel horizontal con las 8 restantes (Anillos y Aretes primero) y enlace a `/catalog`; celdas cercanas a las fotos 4:5. Reemplaza el bento de 9 tiles (≈1050 px, se veía como un e-commerce común; decisión del usuario, propuesta B).
3b. **Oro 18K certificado (franja bajo el hero, 2026-12-13/14):** dos promesas tipográficas de igual peso, separadas por un filete `divide-gold/40` (arriba en móvil): "Oro 18K certificado" ("Cada pieza llega con su certificado. Peso, ley y precio a la vista antes de decidir.") y "Garantía de por vida" ("En todas nuestras joyas de oro 18K."), `type-label` (Cormorant 22 / 28). Un ícono lucide dorado por promesa (`BadgeCheck`, `ShieldCheck`; el usuario rechazó la grilla de íconos por genérica), sin el número 750 (el cliente no lo reconoce) y **sin detallar la cobertura**: qué cubre y qué no (material sí; daño, roturas y desgaste no) va en los términos, no en la home (decisión del usuario 2026-12-14). Archivo `landing/trust-strip.astro`.
5. **Destacados:** 4 productos (N, VIP) + enlace "Ver todo".
7. **Testimonios de clientes (2026-12-14, referencia: Platería Ramírez):** `h2` visible. Cada testimonio: foto y encima una tarjeta `bg-surface` desplazada, con comillas Cormorant doradas grandes, la cita en Cormorant 24 y el nombre tras un filete dorado. Sin estrellas, sin "Reseña en Google", sin avatar con inicial. **Desktop `lg+`:** 2 testimonios fijos, sin scroll ni flechas, en espejo (foto a la derecha y tarjeta a la izquierda, luego al revés) y escalonados (el segundo 7 rem más abajo); el tercero se oculta (decisión del usuario: 3 en una fila quedaban apretados). **Móvil y tablet:** los 3 deslizables con scroll-snap, tarjeta al 85 % (60 % en tablet), así asoma la siguiente; flechas "Testimonio anterior/siguiente" junto al título (`lib/rail.ts`). Textos MOCK hasta tener testimonios reales; foto = categoría de lo que compró. Pruebas `e2e/testimonials.spec.ts`.
8. **Compramos tu oro:** banda con fondo `--foreground`, texto claro, un CTA "Cotizar por WhatsApp" (E2).
9. **Envíos (franja, 2026-12-09; fondo 2026-12-19):** franja compacta de 3 ítems (Cali, nacional, internacional) con tiempo estimado, **sin h2 visible** (h2 `sr-only` "Envíos"), sobre el arena de la zona inferior con una línea dorada `border-gold/30` arriba (ya no fondo blanco con `border-y`). Patrón de franja de beneficios de VIP justo antes del footer. Datos mock hasta confirmar.
10. **Footer (2026-12-09):** fondo `--muted` (`#EFE8DC`, tono arena) distinto del marfil de la página y del blanco de la franja de Envíos: la separación es el cambio de tono (PR) más `border-t`. Ver §5 "Footer". Sin sección de tienda física ni medios de pago (no hay pago en línea).

## 5. Componentes

### Tarjeta de producto
- Imagen 4:5 sobre `--surface`; segunda imagen (pieza en uso) al hacer hover en desktop (N, VIP).
- Nombre (máx. 2 líneas), metadatos "3,2 g · Oro amarillo 18K" (N), precio.
- Máximo un badge sobre la imagen: "Nuevo" o "Agotado". Con descuento: precio final, precio original tachado en `--muted-foreground` y **un** badge neutro pequeño "-15 %" junto al precio (nunca rojo, nunca urgencia).
- Imagen y nombre enlazan a la ficha. Debajo del precio, un botón `outline` `sm` a todo el ancho: "Añadir a la bolsa" (reutiliza `useProductActions`); en productos con variantes "Elegir opciones" (enlaza a la ficha); agotado: "Agotado" deshabilitado. Sin vista rápida. Corazón de favorito arriba a la derecha (único ícono sobre la imagen).
- Grilla: 4 columnas desktop, 3 tablet, 2 móvil; gap 24 / 16 px.

### Listado de categoría
- Título display + conteo de piezas. Filtros: color del oro, tipo, rango de precio. Desktop: barra horizontal de filtros sobre la grilla; móvil: botón "Filtrar" que abre un drawer inferior (oportunidad: ninguna referencia lo resuelve bien). Ordenar: relevancia, precio, novedades, con el `Select` de shadcn (disparador en píldora como el botón "Filtrar", menú sobre `--surface`). "Cargar más" en lugar de paginación (EG, VIP): pendiente, hoy se muestra la lista completa.

### Ficha de producto
- Desktop dos columnas (galería 7/12, compra 5/12, sticky). Galería con miniaturas debajo; incluye al menos una foto en uso (VIP).
- Bloque de compra en este orden: título display → metadatos (peso, ley, color) → precio → variantes en píldoras (talla/largo) (VIP) → **"Añadir a la bolsa"** (CTA oscuro, ancho completo) → enlace "Preguntar por WhatsApp" con mensaje precargado con nombre, variante y URL (EG) → 3 garantías con ícono: certificado 18K, garantía, envío nacional e internacional (N).
- Debajo: acordeón "Especificaciones", "Cuidados", "Envíos y garantía" (N), luego "También te puede gustar" (4 productos).
- Móvil: barra fija inferior con precio + "Añadir a la bolsa" (VIP).
- Desktop: cuando el bloque de compra queda menos de 50 % visible al hacer scroll, aparece una tarjeta fija arriba a la derecha (miniatura, título, precio final y "+"); el "+" despliega variantes, "Añadir a la bolsa" y favorito. Se oculta al volver el bloque a la vista. Una sola transición de 200 ms; sin animación con `prefers-reduced-motion`.

### Bento de categorías
- **Por qué (2026-12-13):** el bento de 9 tiles iguales medía ≈1050 px y se leía como un e-commerce común. Propuesta B elegida por el usuario: jerarquía de dos niveles (PR) con las 3 categorías principales a la vista y el resto en un riel. Baymard: todas las categorías de primer nivel siguen en la home (también están en el nav y el footer, así que ninguna depende solo del riel); los carruseles fallan en el 46 % de los sitios, por eso el riel no rota solo, se desliza, tiene flechas en desktop y deja asomar la siguiente tarjeta.
- **Sin título visible:** `h2` "Categorías" en `sr-only`; la sección conserva su nombre accesible (`region`).
- **Bloque principal (`data-category-bento`, 2026-12-14, propuesta A elegida por el usuario):** Cadenas (elegida por slug) + un texto editorial, sin foto: "Oro 18K para llevar toda la vida." (Cormorant `text-3xl` / `lg:text-5xl`, `text-balance`) y una línea de apoyo. **Móvil:** el texto arriba y Cadenas debajo (`aspect-[4/3]`). **Tablet `md`:** dos columnas, Cadenas `aspect-[4/5]` y el texto centrado en vertical con `pl-10`. **Desktop `lg+`:** `grid-cols-12 h-[30rem]`, Cadenas `col-span-6` y el texto centrado en vertical con `pl-16`. Las fotos son 4:5: ninguna celda pasa de 1,45 : 1 y el bloque no pasa de 560 px de alto (probado). Se descartaron (capturas comparadas): texto con foto 1:1, 4:3, 3:4 o ancha, y Anillos y Aretes en el bento.
- **Flechas** "Anteriores" / "Siguientes" (44 px, outline) debajo del riel, en la misma fila que **"Ver todas las joyas"** (enlace a `/catalog`, a la izquierda; las flechas a la derecha), solo en `md+`; se deshabilitan en cada extremo. Marcado compartido con los testimonios en `landing/rail-arrows.astro`; la lógica de scroll en `lib/rail.ts` (`bindRail`).
- **Riel (`data-category-rail`):** las 8 restantes, Anillos y Aretes primero, el resto en orden del registro (todos los tamaños). `scroll-snap` nativo (`snap-x snap-mandatory`, la última `snap-end` para que se vea entera), sin librería, sin barra visible, `scroll-smooth` y `scroll-auto` con movimiento reducido. Tarjetas 4:5: `w-60` en desktop, `42 %` en móvil (asoma la tercera). En móvil sangra hasta el borde de la pantalla (`-mx-4 px-4`). Al recibir foco, la tarjeta se lleva a la vista (los navegadores no desplazan una tarjeta medio visible).
- **Etiqueta:** dentro de la foto, abajo a la izquierda, sobre una placa sólida `bg-background` (`px-3 py-1.5`, radio 0); **siempre Cormorant** (pedido del usuario 2026-12-14): Cadenas 28 px, el riel 22 px en móvil y 24 px desde `md`; subrayado dorado en hover y foco. Nunca texto directo sobre la foto. Componente `landing/category-tile.astro`.
- **Pruebas:** `apps/ecommerce/e2e/category-section.spec.ts` (9 categorías una vez, título oculto, bento y riel, sin desborde de página, asoma la siguiente, foco por teclado, flechas, altura < 900 px, movimiento reducido). Contraste: `e2e/theme.spec.ts` en los dos temas.

### Catálogo (`/catalog`)
- Página estática (SSG): migas Inicio / Catálogo, h1 "Todas las joyas" + conteo, fila de chips con las 9 categorías (enlaces a `/category/{slug}`; "Todas" activo) y el mismo listado que la página de categoría (`CategoryCatalog`, `client:visible`) con todos los productos.
- Nav (2026-12-13): las 9 categorías viven en el panel Joyas (desktop) y en la sección Joyas del menú lateral (móvil), siempre con "Ver todas las joyas" a `/catalog`.

### Footer
- Fondo `bg-muted` + `border-t`: la separación es el cambio de tono (PR, VIP, HW). Títulos de columna en versalitas `text-[13px] tracking-[0.12em]`.
- Desktop `md:grid-cols-12`: **Marca** (`col-span-3`: imagotipo con lobo, una línea de descripción, redes) · **Joyas** (`col-span-4`: categorías en **2 columnas** + "Ver todas las joyas") · **Invictus** (`col-span-2`: Compramos tu oro, Sobre nosotros, Favoritos) · **Atención** (`col-span-3`: horario y WhatsApp con número). Ninguna columna pasa de ~6 filas (la columna única de 12 enlaces se veía larga).
- **Redes:** íconos planos de un color (Simple Icons, `fill="currentColor"`) en `social-glyph.astro`, dentro de un círculo de 44×44 px con borde; hover dorado. Siguen el tema. Decisión del cliente 2026-12-13: reemplaza la regla anterior de íconos oficiales a color.
- Móvil: todo apilado; Joyas mantiene sus 2 columnas.
- Barra inferior con `border-t`: ©, enlace **"Preferencias"** (botón `link`, abre el dialog con "Modo oscuro" y, en temporada, "Nieve") y crédito, `text-xs`.
- Sin boletín ni sellos de pago.

### Bolsa (ruta `/cart`)
- **Nombre (2026-12-13, decisión del usuario):** en toda la interfaz "bolsa": botón del header "Mi bolsa (n)", sheet "Mi bolsa", "Tu bolsa está vacía", toast "Agregado a tu bolsa" / "Ver bolsa", título de página "Mi bolsa | …". Rutas, slugs y código siguen en inglés (`/cart`, `cart-sheet.tsx`).
- **Sheet:** título Cormorant `text-2xl`; vacío con ícono de bolsa dorado y "Ver colección" → `/catalog`; pie: subtotal, nota de envío y una línea sin íconos "Cada pieza con certificado de ley 18K y garantía de por vida." (`bag-assurance.tsx`, también al pie del resumen en `/cart`), "Finalizar pedido" y "Seguir comprando".
- Reutiliza el carrito existente. CTA único "Finalizar pedido por WhatsApp"; el mensaje lista pieza, variante, precio, URL y total.

### Búsqueda (aprobada 2026-12-13)

Fuentes: `design/references/search-ux.md` (MJ Mejuri, MS Missoma, GJ Gorjana, AP Apple), `SYNTHESIS.md` (HW, EM, TF) y Baymard / NN/g / W3C APG (enlaces en `search-ux.md`).

- **Contenedor.** Se reutiliza el `Sheet side="top"` (Radix Dialog: trampa de foco, Esc, foco vuelve al disparador; MJ). Desktop: panel a todo el ancho con scrim, contenido `max-w-7xl`, alto máximo 70vh con scroll interno (HW, EM, MJ, MS; Baymard: atenuar la página). Móvil: pantalla completa `h-dvh` (EM, MJ, MS, AP). **Sin drawer de vaul**: el teclado lo empuja, su bloqueo de scroll falla con autofocus e iOS desplaza el viewport; ninguna referencia lo usa.
- **Disparador.** Lupa `Search` 20 px en `iconButtonClass`, `aria-label="Buscar"`. Móvil a la izquierda junto al menú (EM). Desktop: lupa + etiqueta "Buscar" (NN/g: campo visible, +91 % de uso).
- **Campo.** `InputGroup` sobre `bg-surface`, `h-11`, radio 8 px, `type="search"`, `name="q"`, `enterkeyhint="search"`, `autocomplete="off"`, autofocus (MJ, MS, HW, EM). Placeholder "Buscar anillos, cadenas, dijes…". La lupa del inicio es el botón de envío (Baymard: envío visible en móvil). Con texto aparece "Borrar" al final (MJ). Sin `required`: enviar vacío no hace nada. El título "Buscar" queda **visible** y fijo junto al campo; solo los resultados se desplazan (decisión del usuario 2026-12-13).
- **Antes de escribir.** "Búsquedas populares": 5–6 chips editables desde Strapi (campo en `Global`), no fijos en código: el equipo sabe qué productos existen; si el campo está vacío se muestran solo las categorías (MJ, MS). "Categorías": 4 tiles con foto del registro de categorías, 4 columnas en desktop y 2×2 en móvil (EM).
- **Autocompletado** (desde 2 caracteres, índice local). Sin acentos ni mayúsculas; sinónimos argolla/aro/alianza → anillo, collar → cadena, pendiente → dije, manilla/brazalete → pulsera. Grupos en orden: Sugerencias (5 desktop, 4 móvil), Categorías (hasta 3 → `/category/{slug}`), Productos (4 desktop, 3 móvil) (Baymard, MS). Lo escrito en peso normal y lo predicho en `font-medium` (Baymard). Desktop en dos columnas 4/12 + 8/12 (MS); móvil una columna. En resultados (panel y página) se resaltan las palabras que coinciden en el nombre del producto; detalle visual pendiente de la construcción. Última opción: "Ver los N resultados de «consulta»" → `/search?q=` (GJ).
- **Vista previa.** Fila con `ProductThumbnail size="md"` `rounded-none`, nombre Geist, metadatos de `product-meta.ts` y `ProductCardPrice`; toda la fila enlaza a la ficha, sin carrito ni favorito (Principio 2).
- **Teclado y ARIA** (combobox APG; MS). Input `role="combobox"` con `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant`; `listbox` con `group` y `option`. ↑/↓ con vuelta; Enter navega a la opción activa o a `/search?q=`; Esc cierra; `aria-live="polite"` anuncia "N resultados". **Atajo de escritorio:** `Ctrl + K` (`⌘ + K` en Mac) abre el panel desde cualquier página; sin indicador `<kbd>` visible (decisión del usuario 2026-12-13), solo `aria-keyshortcuts` en el botón. Lo escucha solo el `NavSearch` de la barra de escritorio (`shortcut`); con el panel abierto, `Ctrl + K` sube una opción (cmdk). Implementación: primitiva `Command` de shadcn (cmdk, `shouldFilter={false}`, `loop`), componiendo según el ejemplo ReUI `c-command-3` (grupos). No se usa el `autocomplete` de ReUI: depende de Base UI y el proyecto es Radix.
- **Dos niveles, un solo motor.** El panel del nav es la búsqueda rápida (vista previa, pocos resultados); `/search` es la página completa (todos los resultados con filtros y orden). Ambos usan el mismo índice y `search-engine.ts`.
- **Página `/search`.** Estática, consulta leída de `?q=` en el cliente, `noindex, nofollow`. Migas Inicio / Búsqueda; h1 "Resultados para «consulta»" con conteo; campo editable precargado (Baymard); debajo el mismo `CategoryCatalog` (filtros y orden); "Relevancia" usa la puntuación del buscador (EM).
- **Sin resultados** (Baymard, NN/g; anti-patrón HW y EM). En el cuerpo: "No encontramos piezas para «consulta»", campo editable, chips de categorías, "Lo más vendido" con 4 piezas y "Preguntar por WhatsApp" con el mensaje "Hola, busco «consulta» en la tienda Invictus". Nunca mostrar piezas que no coinciden fuera de ese bloque. El panel muestra una versión corta.
- **Movimiento.** Solo la apertura del Sheet y el scrim; resultados sin animación ni escalonado; sin deslizamiento con `prefers-reduced-motion`.
- **Tokens.** `bg-background` en el panel, `bg-surface` en campo e imágenes, títulos de grupo `text-muted-foreground text-xs`, opción activa `bg-muted`, divisores `--border`, chips de `/catalog`.
- **Arquitectura (SSG).** `src/pages/search-index.json.ts` genera en el build un índice reducido desde `productRepository`. `NavSearch` carga índice y motor con `import()` + `fetch` al mostrar intención (hover/foco en la lupa o al abrir), una sola vez. `src/pages/search.astro` sigue el patrón de `catalog.astro`. Código en `src/features/search/` (`domain/normalize.ts`, `domain/search-doc.ts`, `lib/search-engine.ts`, `hooks/use-search.ts`, `components/search-panel.tsx`, `search-product-row.tsx`, `search-no-results.tsx`, `search-results.tsx`). Motor: Orama, confirmado tras un spike (~50 productos, 20 consultas). Fase 2 solo con evidencia: recientes en `localStorage`, contenido no-producto, Meilisearch (rompe SSG; requiere excepción a AGENTS.md).

- **Ajustes de la construcción (2026-12-13):** campo `h-11`; panel desktop hasta 80vh; columnas `md` 5/12 + 7/12 y `lg` 4/12 + 8/12, iguales antes y después de escribir; antes de escribir: recientes (con "Borrar recientes"), populares, categorías en chips `media` y "Lo más vendido"; filas con ancho máximo `max-w-2xl`; h1 de `/search` = "Resultados para «consulta»" en `type-page`, sin antetítulo. Recientes se mantienen y se revisan a las 4 semanas.

| Hacer | No hacer |
|---|---|
| Foco en el campo al abrir; Esc y X cierran | Drawer inferior de vaul con teclado |
| Populares y categorías antes de escribir | Panel vacío antes de escribir (HW, GJ) |
| Grupos separados, resaltar lo predicho | Mezclar categorías y productos en una lista |
| Sin resultados con categorías, destacados y WhatsApp | Una sola línea "Sin resultados" (HW, EM) |
| Índice generado en el build (SSG) | Llamar a Strapi desde la isla |
| Fila compacta sin CTA en la vista previa | `ProductCard` completa dentro del panel |

### Patrones estandarizados (auditoría 2026-12-13)
- **Chip** (`ui/chip.tsx`, píldora, `text-sm`, borde `--border`, `focus-ring`): `link` (navegación por categorías; hover borde `--gold`; alto 36), `filter` (toggle con `aria-pressed`; seleccionado `border-foreground ring-1 ring-foreground`; hover `border-foreground/40`), `media` (foto 32 px circular + etiqueta; alto 40). No escribir clases de chip a mano.
- **Enlaces de texto** (`Button`): `link` = acción de texto principal ("Ver todo", "Preguntar por WhatsApp", guía de tallas), subrayado dorado `link-underline` (1 px, offset 4; `@utility` en `global.css`, también para enlaces del nav y de la bolsa: nunca `decoration-gold`/`underline-offset-*` a mano). `subtle` = acción secundaria ("Borrar", "Borrar recientes"), `text-muted-foreground`, subrayado solo al hover. Solo esos dos.
- **`MetaLine`** (`share/meta-line.tsx`): único patrón de metadatos ("Anillos", "3,2 g", "Oro 18K") separados por el ícono lucide `Dot`, nunca el carácter "·"; clave por índice, así que acepta partes iguales. En la fila de búsqueda cada parte se recorta con elipsis.
- **Riel con flechas:** `lib/rail.ts` (`bindRail`) + `landing/rail-arrows.astro` (props: `controls`, etiquetas, `prevHook`, `nextHook`); botones outline de 44 px.
- **Placa de categoría** (`landing/category-tile.astro`): foto 4:5 con la etiqueta en Cormorant sobre placa sólida abajo a la izquierda (`type-label`; 28 en la principal, 22/24 en el riel).
- **Bolsa en el nav:** enlace `/cart` renderizado en el servidor (`role="button"`); ya hidratado abre el sheet, antes de hidratar navega a `/cart`.
- **Fila compacta de producto:** miniatura `rounded-none`, nombre Geist `text-sm`, metadatos `text-xs` gris, precio `font-semibold tabular-nums` a la derecha con el mismo borde derecho en todas las filas; toda la fila enlaza a la ficha; sin CTA.
- **Panel de dos columnas:** navegación (texto) a la izquierda + productos a la derecha; títulos de grupo `text-xs text-muted-foreground`; opción activa `bg-muted`.
- **Resaltado de coincidencias:** `<mark>` sin fondo, `font-semibold`.

### Página "Compramos tu oro"
- Hero corto con título display y CTA "Cotizar por WhatsApp".
- 3 pasos: 1) envíanos foto y peso, 2) te damos una cotización, 3) pago. Sin precio del gramo (E2).
- FAQ corta (qué compramos, cómo se paga, si necesito factura). Contenido mock hasta confirmar.

## 6. Datos mock (provisionales)

Hasta definir los content-types en Strapi, la UI usa mocks tipados con esta forma mínima. No es el esquema final.

```ts
type MockProduct = {
  slug: string;
  name: string;                     // "Cadena Gucci 50 cm"
  category: 'anillos' | 'cadenas' | 'aretes' | 'pulseras' | 'dijes';
  weightGrams: number;              // 3.2
  karat: 18;
  goldColor: 'amarillo' | 'blanco' | 'rosa';
  priceCop: number;                 // 1250000
  variants?: { label: string; options: string[] }; // { label: 'Largo', options: ['45 cm', '50 cm'] }
  images: { studio: string; inUse?: string };
  badge?: 'nuevo' | 'agotado';
  certified: boolean;
};
```

Imágenes mock: placeholders neutros sobre `--surface`, nunca fotos de las referencias.

## 7. Hacer / no hacer

| Hacer | No hacer |
|---|---|
| Peso y ley en tarjetas y ficha | Ocultar el precio (EG) |
| Un CTA principal por vista | Dos botones de colores compitiendo (VIP) |
| Mensaje de WhatsApp con producto y URL | WhatsApp con mensaje genérico (VIP) |
| 2 columnas en móvil | 1 columna con tarjetas gigantes (EG) |
| Dorado solo como acento | Bloques grandes dorados o degradados metálicos |
| Copys sobrios en español neutro | Emojis, mayúsculas gritadas, "¡Ahorras!" |
| Descuento: precio final + original tachado + un badge neutro "-15 %" | Descuentos en rojo, varios badges, cuentas regresivas o urgencia |
| Íconos de `lucide-react` (AGENTS.md) | Íconos decorativos en cada elemento |
| `Chip`, `Button link/subtle`, `focus-ring`, `type-*` | Clases de chip, foco o títulos copiadas a mano |
| Un solo h1 con la frase completa | Antetítulos en mayúsculas con tracking |

## 8. Verificación

Antes de dar por terminada una vista: capturas a 1440x900 y 390x844, revisión con `audit-ai-design-slop`, contraste AA en texto, foco visible en todos los elementos interactivos y respeto de las reglas de rendimiento de `AGENTS.md` (islas `client:visible` / `client:idle`). Desborde horizontal: `PW_CHANNEL=msedge pnpm --filter ecommerce test:e2e` tras el build.

Auditoría periódica del sistema: skill `design-system-audit` (después de cada feature o cada 5 PRs). Resultado en `design/audits/YYYY-MM-DD-design-system.md`.

## 9. Decisiones abiertas

- Datos reales de envíos (tiempos, costos), horario de atención y fuente de reseñas.
- Esquema definitivo de producto en Strapi (reemplaza §6).

## 10. Sistema de componentes: cómo modificarlo

Base: **shadcn** (estilo `radix-nova`, Radix + `cva` + Tailwind 4). El código de cada primitiva vive en el repo, es nuestro y se edita. Para piezas complejas que shadcn no trae (filtros, data-grid, etc.) se busca primero en **ReUI** (registry compatible con shadcn) antes de escribir una desde cero. Tres capas, de la más global a la más específica:

1. **Tokens** — `apps/ecommerce/src/styles/global.css`. Colores (`:root`), fuentes y radio (`@theme inline`). Cambiar la marca = cambiar aquí. Todos los componentes leen estos tokens: por eso cambiar `--font-heading` puso en serif los títulos de Card, Dialog y Sheet sin tocarlos.
2. **Primitivas** — `src/components/ui/*.tsx` (shadcn). Se adaptan editando sus `variants` de `cva`: forma, tamaños y variantes nuevas. Ejemplo: `button.tsx` pasó a `rounded-full`, alturas 36/44/48 px y `link` con subrayado dorado. No contienen lógica de negocio ni textos.
3. **Componentes de producto** — `src/features/<dominio>/components/` (ej. `ProductCard`, `CartSheet`). Componen primitivas y aplican las reglas de este documento. Aquí sí hay datos y copy.

Reglas:
- Orden para cambiar un estilo: **token → variante `cva` → className puntual**. Si el mismo `className` se repite en 3 lugares, es una variante.
- Nunca colores literales (`bg-[#…]`, `orange-500`, `base-700`) en componentes: solo tokens semánticos (`bg-primary`, `text-muted-foreground`, `text-gold`). Las paletas `base-*` y `orange-*` del arranque son heredadas y se eliminan al migrar cada vista.
- `shadcn add <componente>` para traer una primitiva nueva; después se adapta en su archivo. Si se vuelve a ejecutar sobre un componente ya adaptado, revisar el diff: sobrescribe nuestros cambios.
- Verificar cada cambio de token o variante en las páginas reales (inicio, categoría, ficha, carrito), desktop y móvil.

## Temporadas y preferencias

- Temporadas: registro `SEASONS` en `src/features/seasons/domain/seasons.ts`. Una entrada nueva (id, ventana `from`/`to` inclusiva que puede cruzar el año, `effects`, `theme` opcional con logo y tokens) basta para agregar una temporada. Primera: `christmas`, 1 dic a 6 ene, nieve.
- Solo en build: `resolveBuildSeason()` se llama en el frontmatter de `base-layout.astro`; el HTML sale con `data-season` y solo con los efectos de la temporada activa. No hay fechas ni lógica de temporada en el navegador. Fuera de temporada no se envía nada (ni lienzo, ni enlace "Preferencias").
- Probar o forzar: `SEASON=<id>` fuerza una temporada y `SEASON=none` la apaga en `astro build`. Como la temporada queda fija en el HTML, hay que reconstruir al entrar y al salir de la ventana (1 dic y 7 ene).
- Preferencias: registro `PREFERENCES` en `src/features/preferences/domain/preferences.ts` (id, etiqueta, descripción, valor por defecto, `isAvailable`). Una entrada nueva aparece sola en el diálogo del footer. Un solo store zustand con persistencia (`invictus-preferences`) sirve a React (`usePreference`) y a scripts planos (`getPreference`, `subscribePreference`).
- Nieve: `features/seasons/effects/snow/`. Lienzo fijo con `pointer-events: none` bajo el header (z-40), apagado con `prefers-reduced-motion` o con la preferencia. Los copos se posan sobre el borde del viewport y sobre elementos marcados con `data-snow-surface` (tarjetas, categorías, teléfonos de reels) y se desvanecen, los viejos primero.
- Marca por temporada: `theme.brand` (parcial de `BrandAssets`, `lib/brand.ts`) reemplaza los archivos del lobo: isotipo (favicon SVG y avatar del teléfono de reels), imagotipo horizontal claro/oscuro (footer y menú lateral), imagotipo vertical (avatar del perfil de reels) y favicons PNG / apple-touch. `currentBrand()` (`features/seasons/domain/season-brand.ts`) lo resuelve en build y todo consumidor lo lee de ahí; el menú lateral (isla React) recibe el imagotipo por props desde `base-layout.astro`, el cliente nunca decide por fecha. Fuera de temporada salen los archivos de siempre, sin cambios. Los archivos de Navidad viven en `public/seasons/christmas/` y se hicieron copiando los paths originales del lobo y la palabra sin tocar, más un grupo del gorro. Caché: el nombre lleva `-vN` (`isotipo-christmas-v1.svg`); al cambiar un archivo hay que subir N en el archivo y en el registro, porque el navegador cachea por URL. El modo oscuro exige un nombre con `oscuro` (e2e de tema). `favicon.ico` y `manifest.webmanifest` no cambian en Navidad.

## Log

- 2026-12-13 — Auditoría del sistema (`design/audits/2026-12-13-design-system.md`): 16 desvíos (2 altos, 7 medios, 6 bajos, 1 rechazado). Decisiones: h1 de página `type-page` 28/40, recientes se mantienen, `#A8833A` único dorado de interfaz. Nuevos estándares: `type-*`, `focus-ring`, `Chip` (`link|filter|media`), `Button subtle`, miniaturas radio 0. Skill `design-system-audit` para repetirla.
- 2026-12-13 — Búsqueda (propuesta): Sheet superior con scrim en desktop y pantalla completa en móvil (sin vaul), populares + categorías antes de escribir, combobox APG con grupos, `/search` con `CategoryCatalog` y sin-resultados con WhatsApp. Ver §5 "Búsqueda" y `design/references/search-ux.md`. Referencias HW y EM revisadas; TF bloqueada (403).
- 2026-12-12 — Marca final aplicada al storefront: logo del header local (`public/brand/logotipo.svg`, sin depender del CMS), favicons y manifest nuevos, y tipografía de títulos cambia de Newsreader a Cormorant Garamond 500 solo desde 22 px (por debajo, Geist 500).
- 2026-12-12 — Referencias de alto peso registradas como pendientes de revisar: Harry Winston (HW), Tiffany & Co. (TF), Embrell (EM). Ver `design/references/SYNTHESIS.md`. Prueba del logo en el navbar en `branding/pruebas/navbar-logo.png`.
- 2026-12-09 — Referencia nueva Platería Ramírez (PR). Categorías: bento compacto 1+6 + secundarias en enlaces. Envíos pasa a franja blanca sin h2 visible; footer arena (`--muted`) con redes oficiales. Causa del "continuo": Envíos y footer compartían `bg-background` y solo los separaba un borde `#E4DDD0` casi invisible.

- 2026-12-02 — E6: serif aprobada para títulos (Newsreader). Pedido: sistema de componentes tipo shadcn/ReUI modificable, con diseño propio. Tokens y `Button` re-tematizados.
- 2026-12-02 — Entrevista E1–E5 y síntesis de referencias (`design/references/SYNTHESIS.md`). Documento inicial.
- 2026-12-13 — Rediseño del nav y del menú lateral: Joyas / Servicios / Sobre nosotros (Baymard: categorías en el primer nivel del menú móvil; joyerías de lujo: panel amplio con una imagen). Rutas en inglés: `/catalog`, `/sell-your-gold`, `/about`; las rutas en español redirigen. Ver `odd/tasks/nav-redesign.md`.
- 2026-12-13 — Footer reorganizado (Joyas en 2 columnas, Invictus y Atención aparte), íconos sociales planos y tema oscuro opcional con switch en el footer y `?theme=`. Ver `odd/tasks/footer-dark-theme.md`.
- 2026-12-13 — Categorías de la home: bento de 3 + riel horizontal con las 6 restantes, sin título visible (propuesta B). Ver §5 "Bento de categorías".
- 2026-12-13 — Franja "Oro 18K certificado" bajo el hero con el sello 750 (reemplaza la sección de 3 íconos; garantía de por vida por decisión del usuario) y la interfaz del carrito pasa a "Mi bolsa" sin cambiar rutas. Ver `odd/tasks/trust-strip-bag.md`.
- 2026-12-14 — Auditoría del sistema: 5 desvíos abiertos (0 alta, 3 media, 2 baja), resueltos 10, nuevos 4 (D17-D20). Ver design/audits/2026-12-14-design-system.md.
- 2026-12-14 — Franja de confianza sin 750 ni cobertura (va en términos); bento 8/4 de 45rem para no recortar las fotos 4:5; testimonios con foto y tarjeta superpuesta (sin Google ni estrellas); flechas de rieles compartidas en `lib/rail.ts`.
- 2026-12-14 — Separadores de metadatos: ícono `Dot` de lucide vía `components/share/meta-line.tsx` (tarjeta, ficha, bolsa, buscador); ningún "·" en la interfaz. Texto plano (WhatsApp) usa " - ". Miniatura de la bolsa con `self-start` para conservar el 4:5 de la tarjeta.
- 2026-12-14 — Auditoría del sistema (ronda 2): 8 desvíos abiertos (0 alta, 3 media, 5 baja), resueltos 0, nuevos 3 (D21-D23), 3 sin verificar. Ver design/audits/2026-12-14-design-system-2.md.
- 2026-12-14 — Auditoría ronda 2: resueltos D3, D11, D12, D16, D17, D18, D20, D21, D22, D23 (`link-underline`, `type-label`, `type-price`, `rail-arrows.astro`, `MetaLine` por índice, bolsa como enlace `/cart`, panel Joyas a 22 px). Abiertos: D19 (otro escritor), `/garantia`.
- 2026-12-14 — Pendientes del PR #14 resueltos: (1) testimonios: la lista solo es tabulable mientras se desplaza (`data-scroll-focus` en `lib/rail.ts`; axe scrollable-region-focusable), en desktop fija no; (2) bloque principal: `components/landing/category-order.ts` elige Cadenas o, si falta en el CMS, la primera categoría (ya no desaparece); (3) tokens: `type-label-sm` (22 px) y `type-label-lg` (28 px) en lugar de tamaños sueltos, registrados en tailwind-merge (`lib/utils.ts`) para que ganen a los `text-*` por defecto de los componentes (el menú Joyas medía 14 px por eso); las etiquetas del riel quedan en 22 px en todos los tamaños; (4) botón de la bolsa: `<button type="submit">` nativo de un `<form method="get" action="/cart">` (sin JS lleva a /cart; con JS abre el panel), sin `role="button"` en un enlace y sin cambiar de elemento al hidratar (evita perder el clic en el cambio).
- 2026-12-19 — Zonas de fondo. Toda la zona de productos (hero a filas por categoría) queda en marfil. Desde los reels hasta el footer, un solo tono arena (`--muted`), al que se entra por una ola suave con un hilo dorado (`landing/section-wave.astro`). "Compramos tu oro" pasa a bloque oscuro contenido en el ancho de la página (no franja de borde a borde) y Envíos pierde el fondo blanco: se elimina el efecto cebra marfil, negro, blanco y arena. Reels: header de perfil (imagotipo vertical completo en el avatar, nombre en Cormorant `type-label-lg`, check azul, "18.8K seguidores" fijo en código con conteo al entrar), teléfonos sin bisel ni borde dorado, radio único 1.25rem en feed y modal. Filas por categoría: 7 + "Ver todo", o 3 + "Ver todo" si hay de 3 a 6 piezas, para que ninguna fila quede con la tarjeta sola.
- 2026-12-19 — Temporadas y preferencias: registro de temporadas (build) con Navidad y nieve, registro de preferencias con diálogo en el footer. Ver sección "Temporadas y preferencias".
- 2026-12-19 — Lobo con gorro navideño en la marca durante Navidad (isotipo, imagotipos, favicons) con archivos versionados `-v1` en `public/seasons/christmas/`.
- 2026-12-19 — Tema oscuro por defecto y modo oscuro dentro de Preferencias. El HTML estático sale con `class="dark"` y `theme-color` #14110F; el script inline de `base-head.astro` lee `invictus-preferences` (solo guarda el override `darkMode: false`) y `?theme=light|dark` manda en esa carga sin guardarse. Se retira el switch del footer y la clave `invictus-theme`. Gorro navideño v5 (82 % de alto y 72 % de ancho del v3, en proporción con la cabeza): apoyado sobre el cráneo, la banda cruza en diagonal y la oreja derecha queda dentro, punta y pompón caen a la derecha (`public/seasons/christmas/*-v5`; el imagotipo horizontal suma 40 unidades arriba para que entre la copa). Copos de nieve: cristales de seis brazos pre-renderizados como sprites (3 tamaños: 6, 8 y 11 px, halo horneado por tema) estampados con `drawImage`; los más chicos son puntos.
