# Auditoría del sistema de diseño — 2026-12-13

Alcance: `apps/ecommerce/src` (ui, share, global, landing, features, pages) contra `design/DESIGN.md` (§3, §5, §7, §10). Evidencia: lectura del código y capturas en vivo (Edge vía Playwright) del panel de búsqueda vacío y con «anil» a 1440 px y de `/search?q=zzzz` a 390 px. No se capturaron inicio, ficha ni carrito. Primera auditoría (no hay anterior para comparar).

## Veredicto

La marca se mantiene (marfil, Cormorant ≥ 22 px, CTA oscuro, dorado solo como acento) y no quedan paletas heredadas en uso. El desvío viene de que faltan tokens para cuatro cosas y cada feature las resuelve a mano: **escala tipográfica, foco, chips y enlaces de texto**. La búsqueda trajo buenos patrones nuevos, pero escritos a mano. Primer paso: crear esos cuatro estándares (tokens + `cva`) y migrar las vistas.

## 1. Inventario

### Color
| Token | Código | DESIGN.md | Estado |
|---|---|---|---|
| `--gold` | `#A8833A` | `#A8833A` | OK. La marca (branding/README) usa `#C29B40`. Contraste sobre marfil: `#A8833A` 3,2:1 (pasa 3:1 no textual), `#C29B40` 2,4:1 (no pasa). Es intencional pero no estaba documentado |
| `--ring` | `#A8833A` | — | Casi siempre al 50 % (`ring-ring/50` ≈ 1,7:1, no pasa) |
| `base-*`, `orange-*` | `global.css:245-271` | §10: eliminar | 0 usos: borrar |
| `.dark`, `sidebar-*`, `chart-*` | definidos | "Sin modo oscuro" | Sin usos; se dejan (shadcn) |
| Hex literales | `whatsapp-bubble.astro` (#25D366, permitido), `base-head.astro` (theme-color) | — | OK |

### Tipografía
- 10 tamaños arbitrarios `text-[Npx]`: 15 px ×30, 13 px ×17, 28 px ×9, 56 px ×5, 36 px ×4, 26/32 px ×3, 22/40 px ×2, **10 px ×1**. Ningún token de rol.
- h1 de página: catálogo/categoría 36→56, búsqueda 28→40, favoritos 28→36, checkout 26→32, 404 36→56. Esa escala no existe en §3.
- Cormorant < 22 px: 0 casos en código. §5 "Bento" todavía dice `font-heading text-lg`: el documento quedó atrás.

### Forma, movimiento, foco
- Radios: botones `rounded-full` OK; campos `rounded-lg` OK; `ProductThumbnail` `rounded-lg` por defecto (contradice "imágenes radio 0"); filas del panel `rounded-md`.
- Movimiento: solo hover/apertura, con `motion-reduce`. OK.
- Foco: 4 estilos distintos (D2).

### Primitivas (`components/ui`)
`button` (pill, 36/44/48, `link` dorado), `input`/`input-group`/`select`/`textarea` (shadcn: `ring-3 ring-ring/50`), `product-thumbnail` (radio 8), `command` (nueva, cmdk), `badge`, `sheet`, `drawer`, `dialog`, `accordion`, `breadcrumb`, `carousel`, `field`, `label`, `radio-group`, `scroll-area`, `separator`, `skeleton`, `sonner`, `navigation-menu`, `aspect-ratio`, `button-group`, `card`. No existe primitiva de chip.

## 2. Desvíos

| # | Archivo:línea | Problema | Regla | Sev. | Arreglo |
|---|---|---|---|---|---|
| D1 | `catalogo.astro:22`, `search-no-results.tsx:6`, `category-catalog.tsx:42-43`, `search-panel.tsx` (chips) | 3 estilos de chip copiados a mano (hover dorado vs `foreground/40`; foco `ring-2` vs `ring-3/50`; alto 36 vs 40) | §10 "3 repeticiones = variante" | alta | `components/ui/chip.tsx` (cva: `link`, `filter`, `media`) |
| D2 | `button.tsx:9`, `input*.tsx`, `select.tsx:37`, `textarea.tsx:10`, `category-catalog.tsx:42`, `product-gallery.tsx:101,122`, `product-info.tsx:130,294`, `ProductCard.tsx:58`, `size-guide-dialog.tsx:30` | Foco `ring-3 ring-ring/50` = 1,7:1; en otras vistas `ring-2 ring-ring` (3,2:1); la búsqueda usa `border-foreground ring-0` con sobrescrituras | §8 foco visible, WCAG 1.4.11 | alta | Regla única de foco: `focus-ring` en controles; borde `foreground` en campos |
| D3 | `button.tsx:24`, `featured-products.astro:23`, `category-mosaic.astro:52`, `footer.astro:31`, `size-guide-dialog.tsx:30`, `search-panel.tsx`, `search-no-results.tsx:44` | 4 estilos de enlace de texto; vistas que copian la variante `link` | §10 token→cva | media | Dos niveles en `button.tsx`: `link` (dorado) y `subtle` (gris) |
| D4 | `catalogo.astro:43`, `category/[category].astro:63`, `search-results.tsx:46`, `wishlist-view.tsx:28`, `cart-checkout-view.tsx:23`, `404.astro:19` | h1 de página con 5 escalas en px literales | §3 | media | Tokens de rol `type-hero`, `type-page`, `type-section`, `type-product` |
| D5 | `search-results.tsx:43-46` | Antetítulo en mayúsculas con tracking (único en el sitio); el h1 queda solo «consulta» | §7, §5 Búsqueda | media | Un solo h1 "Resultados para «consulta»" |
| D6 | `ui/product-thumbnail.tsx:29`, `search-product-row.tsx:13` | Miniatura `rounded-lg`/`rounded-md` | §3 imágenes radio 0 | media | `rounded-none` por defecto |
| D7 | `search-panel.tsx` (recientes) | "Borrar" de recientes se confunde con el "Borrar" del campo | claridad | media | Etiqueta "Borrar recientes" |
| D8 | `share/CountBadge.tsx:8` | Contador a `text-[10px]` | §3 mínimo 12 px | media | `text-xs`, `size-5` |
| D9 | `ProductCard.tsx`, `ProductCardPrice.tsx`, `ProductBadge.tsx`, `ProductLikeButton.tsx`, `share/CountBadge.tsx`, `ProductGrid.tsx`, `ProductList.tsx`, `QuantitySelector.tsx`, `components/Icon.tsx`, `useProductActions.ts`, `useShare.ts`, `nav/useNavScroll.ts` | Archivos en PascalCase/camelCase | AGENTS.md kebab-case | media | Renombrar + imports + barrels, en un solo cambio |
| D10 | `nav-search.tsx` | La auditoría proponía `SheetTitle` `sr-only` | — | — | **Rechazado**: el usuario pidió el título "Buscar" visible y fijo junto al campo (odd/tasks/site-search.md L6). Se actualiza §5 |
| D11 | `search-panel.tsx` (columna derecha) | A 1440 px el precio queda lejos del nombre | §2.1 | baja | Ancho máximo de fila (`max-w-2xl`) |
| D12 | `search-panel.tsx`, `nav-search.tsx` | El código cambió frente a la especificación (columnas, `h-11`, 80vh, "Lo más vendido") | §5 Búsqueda | baja | Actualizar la especificación |
| D13 | `global.css:245-271` | Paletas `base-*`/`orange-*` sin uso | §10 | baja | Borrar |
| D14 | `DESIGN.md` §5 Bento | Dice `font-heading text-lg`; el código usa Geist (correcto) | §3 | baja | Corregir el documento |
| D15 | `catalogo.astro:22`, `category-catalog.tsx:42`, `button.tsx` `sm` | Chips y botones `sm` de 36 px | WCAG 2.5.8 (pasa 24 px) | baja | Aceptado con `gap-2` |
| D16 | `/search` 390 px | La burbuja de WhatsApp tapa la esquina de la segunda tarjeta | — | baja | `pb-20` móvil en la grilla |

## 3. Patrones nuevos a estandarizar

| Patrón | Origen | Dónde |
|---|---|---|
| Chip con miniatura (foto 32 px + etiqueta, alto 40) | `search-panel.tsx` | `ui/chip.tsx` `media` |
| Chip de enlace / de filtro | `catalogo.astro`, `category-catalog.tsx` | `ui/chip.tsx` `link` / `filter` (`aria-pressed`) |
| Botón de texto discreto | `search-panel.tsx` | `button.tsx` `subtle` |
| Foco de campo: borde `foreground` 1 px, sin anillo | `search-panel.tsx` | Base de `input`, `input-group`, `select`, `textarea` |
| Fila compacta de producto | `search-product-row.tsx` | Documentar; componente compartido al 2.º uso |
| Panel en dos columnas con títulos de grupo `text-xs` gris | `search-panel.tsx` | Patrón documentado |
| Resaltado de coincidencia: `<mark>` sin fondo, `font-semibold` | `highlight.tsx` | Documentar |

## 4. Plan por olas

**Ola 1 (paralelo)**
- **U1 Tokens** — `styles/global.css`: `@utility type-hero|type-page|type-section|type-product`, `@utility focus-ring`, borrar `base-*`/`orange-*`. *Acepta:* build OK; `rg "(base|orange)-\d{2,3}" src` = 0.
- **U2 Primitivas** — `ui/chip.tsx` (nuevo), `button.tsx`, `product-thumbnail.tsx`, `input.tsx`, `input-group.tsx`, `select.tsx`, `textarea.tsx`, `share/CountBadge.tsx`. *Acepta:* `rg "ring-3|ring-ring/50" src/components/ui` = 0; tests pasan.

**Ola 2 (paralelo, tras la ola 1)**
- **U3 Búsqueda** — `features/search/components/*`, `nav-search.tsx`: `Chip`, `subtle`, sin sobrescrituras de foco/radio, un solo h1, "Borrar recientes", ancho máximo de fila, `type-page`. Título "Buscar" visible (D10 rechazado).
- **U4 Catálogo y producto** — `catalogo.astro`, `category/[category].astro`, `category-catalog.tsx`, `product-gallery.tsx`, `product-info.tsx`, `ProductCard.tsx`, `size-guide-dialog.tsx`, `wishlist-view.tsx`.
- **U5 Landing, global, carrito y páginas** — `components/landing/*`, `footer.astro`, `nav-desktop.tsx`, `nav-brand.tsx`, `mobile-menu-drawer.tsx`, `features/cart/components/**`, `404.astro`, `compramos-tu-oro.astro`. *Acepta:* `rg "text-\[(2[2-9]|[3-5]\d)px\]" src` = 0.

**Ola 3 (sola)**
- **U6 kebab-case** — archivos de D9 + imports + barrels + tests.

## 5. Decisiones abiertas

1. **Escala del h1 de página.** Recomendado: `type-page` = 28/40 px para catálogo, categoría, búsqueda, favoritos, carrito y 404; 36/56 solo para el hero y "Compramos tu oro".
2. **Búsquedas recientes.** Recomendado: mantenerlas con "Borrar recientes"; quitarlas si no hay evidencia de uso en 4 semanas.
3. **Dorado.** Recomendado: `#A8833A` como único dorado de interfaz; `#C29B40` solo en logo e impresos.

## Siguiente auditoría
Correr la skill `design-system-audit` después de la próxima feature o cada 5 PRs al storefront y comparar con este archivo.
