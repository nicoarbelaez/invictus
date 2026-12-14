# Auditoría del sistema de diseño — 2026-12-14
Alcance: checklist C1–C15 sobre `apps/ecommerce/src` después de tres cambios: bento y riel de categorías, franja "Oro 18K certificado" con el sello 750 bajo el hero, y la interfaz del carrito renombrada a "Mi bolsa". Capturas a 1440×900 y 390×844, en tema claro y oscuro, de la home, las categorías, la franja, el sheet de la bolsa y `/cart`, sobre `astro preview` en el puerto 4322. El 4321 no estaba levantado. No se capturaron `/search` ni la ficha: no cambiaron.

## Veredicto
El sistema mejoró: de los 16 desvíos anteriores, 10 están resueltos, 1 sigue rechazado y 1 sigue aceptado. La causa raíz de lo nuevo es que no existe un token tipográfico para etiquetas display medianas. Por eso cada sección nueva (categorías, sello, resumen) escribe 22, 26 o 28 px a mano. Primer paso: crear `type-label` (22 → 28 px) y migrar esos cinco usos. El hallazgo de UX más importante es otro: en móvil, `/cart` abre solo un drawer modal de recomendados que tapa el formulario de pago.

## Comparación con 2026-12-13
| ID | Estado | Evidencia |
|---|---|---|
| D1 | resuelto | `ui/chip.tsx` usado en catalog, category-catalog, search-no-results y product-info |
| D2 | resuelto | C6: 0 `ring-3`/`ring-ring/50`; 24 archivos usan `focus-ring` |
| D3 | sigue abierto | C9: `underline-offset-3`, `-4` y `-[6px]` conviven; las etiquetas nuevas de `category-mosaic.astro` repiten el subrayado dorado a mano |
| D4 | resuelto | Todo `<h1>` usa `type-page`, `type-product`, `type-hero` o `sr-only` |
| D5 | resuelto | C8: sin mayúsculas fuera del footer (aprobadas en §5) |
| D6 | resuelto | C7: 0 |
| D7 | resuelto | `search-panel.tsx:226` "Borrar recientes" |
| D8 | resuelto | C4: 0 |
| D9 | resuelto | C11: 0 archivos fuera de kebab-case |
| D10 | rechazado (se mantiene) | Título "Buscar" visible, decisión del usuario |
| D11, D12, D16 | sin verificar | No se capturó la búsqueda en esta ronda |
| D13 | resuelto | C2: 0 |
| D14 | resuelto | §5 "Bento de categorías" reescrita el 2026-12-13 |
| D15 | aceptado (se mantiene) | Chips y botones `sm` de 36 px |

Nuevos: D17, D18, D19, D20.

## 1. Inventario
- C1 hex: solo `base-head.astro` (`theme-color`). OK.
- C2 paletas heredadas: 0. C4 texto < 12 px: 0. C7 radio en imágenes: 0. C11 nombres: 0.
- C3 tamaños arbitrarios: `13px` ×19 y `15px` ×32 (cuerpo, aprobados); títulos y etiquetas display: `22px` ×4, `26px` ×1, `28px` ×4, `40px` ×1. Ver D17.
- C5 Cormorant chica: `nav-desktop.tsx:100,161` (`text-lg`); `checkout-form.tsx:29` es falso positivo (Cormorant solo en `md` con `text-2xl`). Ver D18.
- C6 foco: OK. C8: solo los títulos del footer (aprobados en §5 Footer).
- C10 clases repetidas: constantes locales por archivo (`category-mosaic`, `nav-desktop`, `search-panel`, `footer`), sin cadenas copiadas entre archivos.
- C12 dorado: solo íconos, el dorado sobre tinta en tema oscuro y `sell-your-gold.astro:76` (`text-4xl`, ≥ 24 px). OK.
- C13 `client:load`: solo `/cart`. OK.
- C14 primitivas: `components/ui` sin cambios desde d9f77e5.
- C15 e2e: 207 pasan y 30 se omiten por proyecto. axe WCAG 2.2 AA pasa en las 10 páginas, en los dos temas.

## 2. Desvíos
| # | Archivo:línea | Problema | Regla (DESIGN.md §) | Sev. | Arreglo |
|---|---|---|---|---|---|
| D3 | `category-mosaic.astro:16`, `footer.astro:44`, `nav-desktop.tsx` | Subrayado dorado de enlaces escrito a mano en 3 offsets distintos | §5 enlaces vía `Button link` | media | Utilidad `@utility link-underline` (offset 4, `decoration-gold`) usada también por `buttonVariants link` |
| D17 | `category-mosaic.astro:55,114`, `trust-strip.astro:14,19`, `hero-banner.tsx:126`, `order-summary.tsx:40`, `product-info.tsx:211` | Tamaños display de 22, 26 y 28 px en literales: no hay token entre el cuerpo y `type-section` | §3 escala | media | `@utility type-label` 22/28 para etiquetas y títulos de franja; precios grandes con `type-price` |
| D18 | `nav-desktop.tsx:100,161` vs §3 | §3 limita la Cormorant a ≥ 22 px; §5 Header aprueba Cormorant `text-lg` en el panel Joyas | §3 vs §5 | baja | Decidir una regla. Recomendado: subir el panel a 22 px (`type-label`) |
| D19 | `recommended-drawer.tsx:25-28` | En móvil, `/cart` abre solo un drawer modal de recomendados que tapa el formulario y bloquea el scroll (captura 390×844) | Baymard: no interrumpir el checkout; §2 un objetivo por pantalla | media | Ver decisión 1 |
| D20 | `nav-actions.tsx` (`client:idle`) | Un toque en "Mi bolsa" antes de la hidratación no hace nada; las pruebas e2e necesitaron reintentos para el botón de añadir y el de la bolsa | §6 rendimiento percibido | baja | Hidratar el header con `client:load` solo para los botones de acción, o prerrender el botón como enlace a `/cart` |

## 3. Patrones nuevos a estandarizar
- **Sello 750** (`trust-strip.astro`): marca propia de la joyería, no un ícono de librería. Reutilizable en la ficha (junto a la ley) y en el certificado impreso. Documentado en §5 (3b).
- **Riel con scroll-snap** (`category-mosaic.astro`): `snap-mandatory` + `last:snap-end` + foco que trae la tarjeta a la vista + flechas que se deshabilitan. Si aparece un segundo riel (reels, recomendados), extraerlo a `ui/rail`.
- **Etiqueta bajo la foto en Cormorant** (categorías): candidata a `type-label` (D17).
- **Línea de garantía al pagar** (`bag-assurance.tsx`): una frase sin íconos, compartida por el sheet y `/cart`.

## 4. Plan por olas
1. **Tipografía (D17, D18):** `global.css` + los 6 archivos de D17 + `nav-desktop.tsx`. Aceptación: `rg -n "text-\[(22|26|28)px\]" apps/ecommerce/src` → 0, y el e2e pasa.
2. **Enlaces (D3):** `global.css`, `button.tsx`, `category-mosaic.astro`, `footer.astro`, `nav-desktop.tsx`. Aceptación: `rg -o "underline-offset-[^ \"]+" apps/ecommerce/src | sort -u` → solo dentro de `global.css` / `button.tsx`.
3. **Checkout móvil (D19, D20):** `recommended-drawer.tsx`, `nav-actions.tsx`, `base-layout.astro`. Depende de la decisión 1. Aceptación: una prueba e2e en 390 px verifica que el formulario de `/cart` queda visible sin cerrar nada durante 10 s.

## 5. Decisiones abiertas
1. **Drawer de recomendados en `/cart` móvil (D19).** Recomendado: no abrirlo solo; mostrar "Complementa tu pedido" en línea, debajo del resumen, como en desktop. Alternativa: abrirlo solo cuando la bolsa tiene piezas y el usuario ya bajó hasta el botón de WhatsApp.
2. **Cormorant bajo 22 px (D18).** Recomendado: no; subir el panel Joyas a 22 px.
3. **Garantía de por vida.** El texto promete cobertura de por vida en broches, soldaduras y engastes. Falta una página o un PDF con las condiciones (De Beers y Blue Nile la enlazan desde la promesa). Recomendado: crear `/garantia` antes de publicar.

## Siguiente auditoría
Después de la ola 1, o tras el próximo cambio de UI en la ficha o en la búsqueda (D11, D12 y D16 quedan sin verificar).
