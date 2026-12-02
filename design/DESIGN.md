# DESIGN.md — Invictus

Sistema de diseño del storefront (`apps/ecommerce`). Fuente de verdad para cualquier agente o persona que construya UI. Cada decisión cita la entrevista (E#) o una referencia de `design/references/SYNTHESIS.md` (N = Napoleone, EG = Essential Gold, VIP = VIP Joyería 18K).

## 1. Contexto (entrevista 2026-12-02)

- **E1 — Negocio:** compra y venta de oro. El e-commerce **solo vende** joyería en oro 18K, gama media-alta. Precio siempre visible.
- **E2 — Compra de oro:** página pequeña "Compramos tu oro" que explica el proceso y cierra por WhatsApp. **Sin precio del gramo ni calculadora.**
- **E3 — Dirección visual:** "Joyero de confianza": marfil cálido, serif sobria en títulos, sans para datos, un solo dorado de acento, CTA oscuro.
- **E4 — Conversión:** carrito → WhatsApp. CTA principal "Añadir al carrito"; secundario "Preguntar por WhatsApp". El carrito arma un único mensaje con piezas, variantes, precios y URLs (reutiliza el checkout existente).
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
| `--gold` | `#A8833A` | Dorado de marca (utilidad `text-gold`, `decoration-gold`): líneas, íconos, subrayados, foco decorativo. **No usar en texto menor a 24 px** (contraste ~3:1 sobre marfil) |
| `--primary-foreground` | `#F7F3EC` | Texto sobre CTA oscuro |
| `--destructive` | `#9B2C2C` | Solo errores de formulario. Nunca para promociones |

Sin modo oscuro en v1.

### Tipografía

- **Display (h1, h2, títulos de sección):** serif variable `Newsreader` vía `@fontsource-variable/newsreader`, solo subset latin, peso 400–500. Excepción aprobada a la regla "Una familia tipográfica" de AGENTS.md (E6). Se aplica con el token `font-heading`.
- **Texto y datos:** `Geist Variable` (ya instalada), con `tnum` para precios y gramos.

| Rol | Fuente | Tamaño desktop / móvil | Peso |
|---|---|---|---|
| h1 hero | Display | 56 / 36 | 400 |
| h2 sección | Display | 36 / 28 | 400 |
| h1 ficha | Display | 32 / 26 | 400 |
| Nombre en tarjeta | Geist | 15 / 14 | 500 |
| Metadatos (peso · ley) | Geist | 13 / 13 | 400, `--muted-foreground` |
| Precio tarjeta | Geist | 16 / 15 | 600, tabular |
| Precio ficha | Geist | 24 / 22 | 600, tabular |
| Cuerpo | Geist | 16 / 15 | 400, interlineado 1.6 |
| Nav | Geist | 14 | 500, sin mayúsculas forzadas |

Mínimo absoluto: 12 px (nunca el menú de 12 px en mayúsculas de VIP).

### Espaciado, forma y movimiento

- Escala base 4 px (Tailwind por defecto).
- Contenedor `max-w-7xl` (1280 px), padding lateral 24 px desktop / 16 px móvil.
- Separación vertical entre secciones: 96 px desktop / 56 px móvil.
- **Botones:** `rounded-full` (convención EG/VIP), alto 48 px, padding horizontal 28 px.
- **Imágenes y tarjetas:** radio 0. Las joyas se recortan limpias.
- **Inputs:** radio 8 px, borde `--border`, fondo `--surface`.
- **Movimiento:** solo hover (cambio a segunda imagen 250 ms ease-out, subrayado dorado en enlaces) y apertura de drawers. Sin animaciones de entrada por scroll. Respetar `prefers-reduced-motion`.

## 4. Layout del inicio (orden)

1. **Barra de anuncio** (36 px): un solo mensaje estático, "Envíos a todo Colombia y al exterior" (E5, VIP sin el carrusel).
2. **Header** (72 px, fondo marfil, borde inferior `--border`): logo a la izquierda; nav: Anillos, Cadenas, Aretes, Pulseras, Dijes; a la derecha: "Compramos tu oro" (enlace de texto), búsqueda, favoritos, carrito con contador. Sticky al subir el scroll. Móvil: menú hamburguesa, logo centrado, carrito.
3. **Hero:** dos columnas (texto 5/12, foto 7/12). Título display, una línea de apoyo, **un** CTA "Ver colección". Móvil: foto arriba, texto debajo, CTA a todo el ancho.
4. **Categorías:** mosaico de 5 categorías con foto y nombre sobre la imagen con degradado inferior sutil (VIP). Desktop 3+2, móvil carrusel horizontal con scroll-snap.
5. **Destacados:** 4 productos (N, VIP) + enlace "Ver todo".
6. **Oro 18K certificado:** bloque explicativo en dos columnas: qué significa 18K (75 % oro), certificado y garantía por pieza (E5, VIP). Íconos en dorado.
7. **Reseñas:** 3 reseñas reales con nombre y fuente (E5). Sin estrellas inventadas ni promedios sin fuente.
8. **Compramos tu oro:** banda con fondo `--foreground`, texto claro, un CTA "Cotizar por WhatsApp" (E2).
9. **Envíos:** 3 columnas (Cali, nacional, internacional) con tiempo estimado (datos mock hasta confirmar).
10. **Footer:** WhatsApp, horario de atención, categorías, legales (EG). Sin sección de tienda física.

## 5. Componentes

### Tarjeta de producto
- Imagen 4:5 sobre `--surface`; segunda imagen (pieza en uso) al hacer hover en desktop (N, VIP).
- Nombre (máx. 2 líneas), metadatos "3,2 g · Oro amarillo 18K" (N), precio.
- Máximo un badge sobre la imagen: "Nuevo" o "Agotado". Con descuento: precio final, precio original tachado en `--muted-foreground` y **un** badge neutro pequeño "-15 %" junto al precio (nunca rojo, nunca urgencia).
- Imagen y nombre enlazan a la ficha. Debajo del precio, un botón `outline` `sm` a todo el ancho: "Añadir al carrito" (reutiliza `useProductActions`); en productos con variantes "Elegir opciones" (enlaza a la ficha); agotado: "Agotado" deshabilitado. Sin vista rápida. Corazón de favorito arriba a la derecha (único ícono sobre la imagen).
- Grilla: 4 columnas desktop, 3 tablet, 2 móvil; gap 24 / 16 px.

### Listado de categoría
- Título display + conteo de piezas. Filtros: color del oro, tipo, rango de precio. Desktop: barra horizontal de filtros sobre la grilla; móvil: botón "Filtrar" que abre un drawer inferior (oportunidad: ninguna referencia lo resuelve bien). Ordenar: relevancia, precio, novedades, con el `Select` de shadcn (disparador en píldora como el botón "Filtrar", menú sobre `--surface`). "Cargar más" en lugar de paginación (EG, VIP).

### Ficha de producto
- Desktop dos columnas (galería 7/12, compra 5/12, sticky). Galería con miniaturas debajo; incluye al menos una foto en uso (VIP).
- Bloque de compra en este orden: título display → metadatos (peso, ley, color) → precio → variantes en píldoras (talla/largo) (VIP) → **"Añadir al carrito"** (CTA oscuro, ancho completo) → enlace "Preguntar por WhatsApp" con mensaje precargado con nombre, variante y URL (EG) → 3 garantías con ícono: certificado 18K, garantía, envío nacional e internacional (N).
- Debajo: acordeón "Especificaciones", "Cuidados", "Envíos y garantía" (N), luego "También te puede gustar" (4 productos).
- Móvil: barra fija inferior con precio + "Añadir al carrito" (VIP).
- Desktop: cuando el bloque de compra queda menos de 50 % visible al hacer scroll, aparece una tarjeta fija arriba a la derecha (miniatura, título, precio final y "+"); el "+" despliega variantes, "Añadir al carrito" y favorito. Se oculta al volver el bloque a la vista. Una sola transición de 200 ms; sin animación con `prefers-reduced-motion`.

### Carrito
- Reutiliza el carrito existente. CTA único "Finalizar pedido por WhatsApp"; el mensaje lista pieza, variante, precio, URL y total.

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

## 8. Verificación

Antes de dar por terminada una vista: capturas a 1440x900 y 390x844, revisión con `audit-ai-design-slop`, contraste AA en texto, foco visible en todos los elementos interactivos y respeto de las reglas de rendimiento de `AGENTS.md` (islas `client:visible` / `client:idle`).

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

## Log

- 2026-12-02 — E6: serif aprobada para títulos (Newsreader). Pedido: sistema de componentes tipo shadcn/ReUI modificable, con diseño propio. Tokens y `Button` re-tematizados.
- 2026-12-02 — Entrevista E1–E5 y síntesis de referencias (`design/references/SYNTHESIS.md`). Documento inicial.
