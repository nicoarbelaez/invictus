# Auditoría del sistema de diseño — 2026-12-14 (ronda 2)

Alcance: checklist C1–C15 sobre `apps/ecommerce/src` con el árbol de trabajo sin commitear de `develop` (34 entradas en `git status`; 23 archivos modificados, +326/−206): categorías (`category-mosaic.astro`, `category-tile.astro`, `lib/rail.ts`), franja de confianza (`trust-strip.astro`), testimonios (`reviews.astro`), "Mi bolsa" (carrito, `bag-assurance.tsx`, `cart.astro`, nav), separadores (`meta-line.tsx` y sus 4 usos) y `design/DESIGN.md`. Se leyó el código y se capturó (Playwright + Edge, `astro preview` en el 4322 ya levantado) a 1440×900 y 390×844, tema claro y oscuro: `/`, `/catalog`, `/category/anillos`, una ficha, `/search?q=anillo`, el sheet de la bolsa abierto y `/cart` con una pieza; además recortes de la franja, las categorías y los testimonios. No se capturaron el panel de búsqueda ni `/search?q=zzzz`. Comparada con `2026-12-14-design-system.md` (IDs D# conservados).

## Veredicto
No hay desvíos altos y la tanda nueva respeta las decisiones del usuario: sin "·", "Mi bolsa" completo (0 "carrito" visibles), placas de categoría en Cormorant, franja de dos promesas, testimonios 2/3, flechas bajo el riel. Los 3 desvíos medios de la ronda anterior siguen abiertos (nadie los tocó) y las secciones nuevas los reproducen: causa raíz = faltan dos utilidades compartidas, `type-label` (22/28 px) y `link-underline`, así que cada pieza nueva escribe el literal a mano. Primer paso: crear ambas en `global.css` y migrar los usos. Segundo: decidir el drawer de recomendados en `/cart` móvil, que sigue abriéndose solo (visto en captura 390×844). Además `DESIGN.md` quedó atrasado en la franja y el riel.

## Comparación con 2026-12-14
| ID | Estado | Evidencia |
|---|---|---|
| D3 | sigue abierto | C9: `underline-offset-4` ×7, `-[6px]` ×5, `-3` ×2; `decoration-gold` ×9. Copias nuevas en `category-tile.astro:34` y `cart-item-row.tsx:36` |
| D10 | rechazado (se mantiene) | Título "Buscar" visible |
| D11, D12, D16 | sin verificar | No se capturó el panel de búsqueda ni `/search` móvil |
| D15 | aceptado (se mantiene) | Botones `sm` de 36 px |
| D17 | sigue abierto | C3: `text-[22px]` ×5, `[28px]` ×4, `[40px]` ×1 (el 26 px ya no existe) |
| D18 | sigue abierto | `nav-desktop.tsx:100,161` (`text-xl`, `text-lg` en Cormorant) |
| D19 | sigue abierto (confirmado) | `/cart` a 390 px abre sola "Complementa tu pedido" a los 600 ms y tapa el formulario (`recommended-drawer.tsx:25-28`) |
| D20 | sigue abierto | Sin cambios en `nav-actions.tsx`; los e2e nuevos siguen usando reintentos de clic |

Resueltos en esta ronda: ninguno. Nuevos: D21, D22, D23.

## 1. Inventario
- C1: 3 coincidencias, todas `base-head.astro` (`theme-color`, 331/349/354). OK.
- C2: 0. C4: 0. C7: 0. C11: 0.
- C3: `13px` ×19, `15px` ×34 (cuerpo); `22px` ×5, `28px` ×4, `40px` ×1 (D17).
- C5: 2 reales (D18); `checkout-form.tsx:29` es falso positivo.
- C6: 0 en el primero; 24 archivos con `focus-ring`.
- C8: 1 (`footer.astro:48`, aprobado en §5 Footer).
- C9: ver D3.
- C10: constantes locales; cadenas repetidas ×2: `category-catalog.tsx:210,217` y el input de `search-panel.tsx:131` / `search-results.tsx:72`. `arrowClass` idéntico en `category-mosaic.astro:16` y `reviews.astro:28` (D22).
- C12: solo íconos, `text-gold/50` decorativo de 96 px en `reviews.astro:208` y `sell-your-gold.astro:76` (≥ 24 px). OK.
- C13: `cart.astro:17` y `icon-wrapper.astro:13` (rama `client === 'load'`, sin uso nuevo). OK.
- C14: `git diff --stat HEAD -- src/components/ui`: sin cambios.
- C15 (e2e, build ya hecho, `PW_CHANNEL=msedge pnpm exec playwright test`): 253 pasan, 41 omitidos, 0 fallos (3 proyectos, 294 en total).
- Sin "·" en código de interfaz; solo en los tests que lo prohíben.

## 2. Desvíos
| # | Archivo:línea | Problema | Regla (§) | Sev. | Arreglo |
|---|---|---|---|---|---|
| D3 | `category-tile.astro:34`, `cart-item-row.tsx:36`, `mobile-menu-drawer.tsx:45`, `nav-desktop.tsx:27,100,161,177`, `nav-search.tsx:19`, `footer.astro:44` | Subrayado dorado escrito a mano con offsets 3, 4 y 6 px | §5 enlaces vía `Button link` | media | `@utility link-underline` (offset 4, `decoration-gold`) y usarla también en `buttonVariants link` |
| D17 | `category-tile.astro:35`, `trust-strip.astro:17,32`, `order-summary.tsx:40`, `product-info.tsx:215` (`hero-banner.tsx:126` 28/40) | Tamaños display de 22/28 px en literales | §3 escala | media | `@utility type-label` 22 → 28; precios con `type-price` |
| D19 | `recommended-drawer.tsx:25-28` | Drawer modal automático en `/cart` móvil tapa el formulario y bloquea el scroll | §2 un objetivo por pantalla | media | Decisión 1 |
| D18 | `nav-desktop.tsx:100,161` | Cormorant bajo 22 px | §3 vs §5 Header | baja | Subir a `type-label` o aceptar la excepción |
| D20 | `nav-actions.tsx` (`client:idle`) | Toque en "Mi bolsa" antes de hidratar no responde | §6 | baja | `client:load` solo para los botones de acción, o enlace prerrenderizado a `/cart` |
| D21 | `design/DESIGN.md` §3b, §4.4, §5 Bento, §5 Patrones | Atrasado: §3b dice "sin íconos", `border-gold/60` y Cormorant 24/28 (código: un ícono lucide por promesa, `divide-gold/40`, 22/28); §4.4 dice "6 restantes" (son 8 en el riel); §5 pone las flechas "sobre el riel" (están debajo, junto a "Ver todas las joyas"); falta `MetaLine`, `lib/rail.ts` y `category-tile` en patrones/§10 | §10 | baja | Reescribir esas líneas |
| D22 | `category-mosaic.astro:16,78-100`, `reviews.astro:28,144-164` | Mismo `arrowClass` y par de botones prev/next copiados; `bindRail` ya está compartido, el marcado no | §10 (patrón repetido) | baja | Componente `rail-arrows.astro` (props: ids, labels) |
| D23 | `meta-line.tsx:128`, `search-product-row.tsx:20` | `key={part}` colisiona si dos partes son iguales; la fila de búsqueda recorta sin elipsis (`overflow-hidden whitespace-nowrap`) | — | baja | `key={`${i}-${part}`}`; `truncate` en el contenedor |

Conteo: 8 abiertos (0 altos, 3 medios, 5 bajos); 3 sin verificar; 1 rechazado; 1 aceptado.

## 3. Patrones nuevos a estandarizar
- **`MetaLine`** (`share/meta-line.tsx`): ya es el patrón único de metadatos; documentar en §5 y §10 (D21).
- **Riel con flechas** (`lib/rail.ts` + marcado de flechas): lógica compartida, marcado duplicado (D22).
- **Placa de etiqueta sobre foto** (`category-tile.astro`): candidata a `type-label` (D17); si aparece en otra tarjeta, extraer la placa.
- **Tarjeta de testimonio superpuesta**: única vez; no estandarizar hasta que haya un segundo uso.

## 4. Plan por olas
Las olas 1 y 2 comparten `global.css` y `nav-desktop.tsx`: ejecutarlas en orden.
1. **Tipografía (D17, D18):** `global.css`, `category-tile.astro`, `trust-strip.astro`, `order-summary.tsx`, `product-info.tsx`, `nav-desktop.tsx`. Aceptación: `rg -n "text-\[(22|26|28)px\]" apps/ecommerce/src` → solo `hero-banner.tsx`; e2e verde.
2. **Enlaces (D3):** `global.css`, `button.tsx`, `category-tile.astro`, `cart-item-row.tsx`, `mobile-menu-drawer.tsx`, `nav-desktop.tsx`, `nav-search.tsx`, `footer.astro`. Aceptación: `rg -o "underline-offset-[^ \"']+" apps/ecommerce/src/components apps/ecommerce/src/features | sort -u` → solo `button.tsx`.
3. **Checkout móvil (D19, D20):** `recommended-drawer.tsx`, `nav-actions.tsx`. Aceptación: e2e a 390 px que verifica el formulario de `/cart` visible 10 s sin cerrar nada.
4. **Documento y pulido (D21, D22, D23):** `design/DESIGN.md`, `rail-arrows.astro` nuevo, `category-mosaic.astro`, `reviews.astro`, `meta-line.tsx`, `search-product-row.tsx`. Aceptación: `rg -c "const arrowClass" apps/ecommerce/src/components/landing` → 1 como máximo, e2e verde.

## 5. Decisiones abiertas
1. **Drawer de recomendados en `/cart` móvil (D19).** Recomendado: no abrirlo solo; mostrar "Complementa tu pedido" en línea bajo el resumen, como en desktop.
2. **Cormorant bajo 22 px en el panel Joyas (D18).** Recomendado: subirlo a 22 px (`type-label`).
3. **Página de términos de la garantía.** "Garantía de por vida" ahora aparece en la franja, el bloque editorial de categorías y la línea de la bolsa (`bag-assurance.tsx`), y la cobertura se decidió dejarla en los términos, pero esa página no existe. Recomendado: crear `/garantia` antes de publicar y enlazarla desde la línea de la bolsa.

## Rechazado (no se propone revertir)
Cadenas + bloque editorial sin foto, con Anillos/Aretes en el riel; nombres de categoría sobre placa sólida abajo a la izquierda en Cormorant; franja de dos promesas con un ícono lucide cada una, sin 750 ni detalle de cobertura; testimonios 2 fijos en espejo en desktop / 3 deslizables con peek en móvil, sin Google ni estrellas; "Mi bolsa"/"bolsa" con rutas `/cart`; ningún "·" (ícono vía `MetaLine`); flechas del riel debajo, junto a "Ver todas las joyas". Referencias: `DESIGN.md` Log 2026-12-13/14 y `odd/tasks/trust-strip-bag.md`.

## Siguiente auditoría
Tras la ola 1, o al tocar el panel de búsqueda (D11, D12, D16).
