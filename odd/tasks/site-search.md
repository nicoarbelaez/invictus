# site-search — buscador del nav y página /search

Objetivo: buscador rápido en el nav (sugerencias + productos) y página `/search`, con índice generado en el build (SSG). Rama: `develop` (sin ramas nuevas; sin commits salvo pedido, AGENTS.md). Runner: vitest (`pnpm --filter ecommerce test`).

## Specs

- S1 — Comportamiento pedido: "en el nav la busqueda muestre las sugerencias y si se da enter entra a search con la busqueda pero si da clic a un producto lo lleva a detalles del producto".
- S2 — Diseño aprobado en `design/DESIGN.md` §5 "Búsqueda" (Sheet superior, pantalla completa en móvil, sin vaul; disparador desktop lupa + "Buscar"; grupos Sugerencias / Categorías / Productos; combobox con `Command` de shadcn según ReUI `c-command-3`; `/search` con `CategoryCatalog`; sin resultados con categorías, destacados y WhatsApp).
- S3 — Motor: "Orama tras un spike" (~50 productos, 20 consultas en español: acentos, plurales, errores de tipeo, sinónimos).
- S4 — Búsquedas populares editables en Strapi ("Campo en Strapi"; "No es un poco incoherente fijarlas en el codigo? Si yo nose que productos existan?").
- S5 — "quiero que pueda ver o resaltar las palabras" en los resultados.
- S6 — Guía de referencia (Instagram, jiron.design): el buscador debe hacer visible su estado (enviado, cargando, inactivo).
- S7 — SSG estricto (AGENTS.md): sin llamadas a Strapi desde la isla; índice estático generado en `astro build`; carga del índice solo con intención.

## Tasks

| ID | Specs | Ruta | Estado |
|---|---|---|---|
| T1 dominio + motor (normalize, sinónimos, to-search-doc, search-engine con Orama) + spike | S3, S5 | inline | hecho |
| T2 Strapi: búsquedas populares en `Global` + mapeo + tipos | S4 | inline | hecho |
| T3 índice estático `search-index.json` (docs + categorías + populares) | S7, S4 | inline | hecho |
| T4 panel del nav con `Command` (estados, teclado, Enter → /search, clic → ficha) | S1, S2, S5, S6 | inline | hecho |
| T5 página `/search` + sin resultados | S1, S2, S5 | inline | hecho |
| T6 verificación en navegador (desktop y móvil) y docs | todas | inline | hecho: Edge 360/390/1440 |
| T7 auditoría (debounce, TanStack Query, seguridad, rendimiento) | S6, S7 | delegado | hecho |
| T8 tests de UI contra desborde (Playwright, `pnpm test:e2e`) | L6 | inline | hecho: 24/24 |

## Log

- L1 (2026-12-13, usuario): "Me gustaria algo asi, en el nav la busqueda muestre las sugerencias y si se da enter entra a search con la busqueda pero si da clic a un producto lo lleva a detalles del producto, aqui hay una guia de como construir el buscador en el nav https://www.instagram.com/p/Df3FZ0BIK66/ para mejorar y con buenas practicas arranca con el sistema"
- L2: el post de Instagram está detrás del login; solo se leyó el texto: el buscador debe mostrar si buscó, si está cargando o si está inactivo (S6).
- L3: `ProductRepository.searchProducts` (consulta `$containsi` a Strapi) existe pero no se usa; no sirve en el cliente por SSG. Se deja intacto.
- L4 (2026-12-13, usuario): "Ajusta el /search la UX se ve fatal con salto de lineas, muy grande sen mobile y dektop, busca en intrnet ideas, el focus se ve fatal, y el contenido deberia tener scroll pero el input de busqueda deberia quedar fijo, se puede ocultar el tiutlo de "Buscar" pero el input queda arriba, y en mobile no hay scroll, en mobile hay mucho espacio vacio. Si el "Resultados para «..." cambia el layout de categorias, que por lo que ve se reutiliza el mismo, hazlo sin ningun problema y hace un rediseño /design-taste-frontend. veo muy grande las imagenes y me gustaria mas info pora agagre atambine "Lo mas vendido" que ahora todo cambia a eso, en lugar de destacados, se pone "Lo mas vendido". Ademas la busqueda no tiene debounce? O no es necesario por lo que es estatica? O si es necesario revisa y auditalo para seguirdad y rendimientos /tanstack-query /tanstack-query-best-practices y revisa el check de astor y haz todo son varios sub agentes"
- L5: T1–T5 implementados (motor Orama 23/23 casos sintéticos, campo `BusquedasPopulares`, índice estático, panel con `Command`, `/search`). Reabiertos T4 y T5 por L4; nuevo T7 auditoría (debounce, TanStack Query, seguridad, rendimiento, astro check). "Destacados" de la home pasa a "Lo más vendido"; `SearchDoc.featured` → `bestSeller`.
- L6 (2026-12-13, usuario): "No debias quitar el titulo "Buscar" si debe estar, cambio de oponion tambien debe estar fijo eltitulo y el input, mejor ordenados pero el badge tiene mucho espacio a su derecha y mejor en desktop una columna de dos como esta normal cuando el input tieen un valor (Porque los items de producto itneen mucho espacio entre el contenido y el precio). Reusa el que ya esta de columnas, en mobile esta muy bonito pero quiero que no se muestre el scroll horizontal de las categorias. En mobile los items y mas se estan derbodando, cuidad mucho eso y crea test de UI para no desbordar, ademas la lista de productos el precios no estan alineados"
- L7: auditoría: sin debounce (motor <1 ms en 300 docs; se usa `useDeferredValue`); TanStack Query descartado para el índice (una sola GET estática, islas sin provider común); panel y cmdk fuera del chunk del nav (164 → 142 KB); caché del índice, timeout de 8 s y tope de 80 caracteres. Causa del espacio en chips y precios desalineados: el `CommandItem` de shadcn agrega un ícono de check invisible que ocupa ancho; se oculta en el panel. Pendiente: `/search` serializa todos los productos en el HTML (89 KB con 26 productos), mismo patrón que `/catalogo`.
- L8 (2026-12-13, usuario): "Si hace los ajustes del HTML y ademas quiero que con lo nuevo hace un adutoria para ajustar el sistem desing, para saber que tiene el acual que se debe correguir y que se hizo nuevo para estandarizar en mi actual y ajustar todo el diseño para que sea adecuada y no diseños raros (Quiero que esta auditoria se peuda hacer cada X veces para jsutar y no perder la horientacion, entonces cra una skill o algo asi) hacelo con sub agentes y hace pruebas y hacele 1 y 2 hace todo hasta el 5 el 6 queda como recomendacion"
  - 1 HTML liviano en /catalogo, /category, /search, home; 2 registrar búsquedas sin resultados (adaptador de eventos sin proveedor: no hay analítica instalada); 3 filtros en la URL; 4 sinónimos editables en Strapi; 5 búsquedas recientes en localStorage; 6 contenido no-producto queda como recomendación.
  - Auditoría del sistema de diseño (design-director) + skill de proyecto repetible; luego ajustes de diseño.

| T9 HTML liviano (productos recortados para tarjetas) | L8-1 | delegado W1 | hecho (/search 89→72 KB; props −72 % por producto) |
| T10 filtros en la URL | L8-3 | delegado W2 | hecho |
| T11 sinónimos en Strapi | L8-4 | delegado W3 | hecho |
| T12 recientes + evento de búsqueda sin resultados | L8-2, L8-5 | delegado W4 | hecho (sin proveedor de analítica) |
| T13 auditoría del sistema de diseño + skill | L8 | delegado design-director | hecho: design/audits/2026-12-13-design-system.md + .claude/skills/design-system-audit |
- L9 (2026-12-13, usuario): "En Búsquedas recientes agrega un input group con un X cuando hace hover y x en mobile, por cada historial y mejora la distribuccion UX" / "mueve el # piezas al lado del productos tiene mas sentido. Ese "Explora por categoría" deberia usar el mismo badge con la imagen, porque usa otro?" → hecho en U3 (X como botón hermano de la opción cmdk, no anidado; conteo en el título "Productos" + anuncio sr-only; chips `media` en sin resultados).
- L10: olas de la auditoría aplicadas: U1+U2 (tokens `type-*`, `focus-ring`, `Chip`, `Button subtle`, campos con borde, miniaturas radio 0), U3 búsqueda, U4 catálogo/producto, U5 landing/global/carrito, U6 13 archivos a kebab-case. Gotcha: en `.astro` un componente React con `asChild` no puede envolver un `<a>` (Astro pasa los hijos como HTML estático): usar `chipVariants`/`buttonVariants`. Verificación: 252 unit, lint, tsc, build, 24/24 e2e, revisión visual 375 px y 1440 px. Sin commits.
