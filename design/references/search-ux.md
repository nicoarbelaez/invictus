# Búsqueda — patrones de mercado y tecnología (2026-12-13)

Capturas en `search-mejuri/`, `search-missoma/`, `search-gorjana/`, `search-apple/` (desktop y móvil: empty, typing, results, noresults). Cartier, Pandora y Zara bloquearon el acceso automático (no se intentó saltar). Ver también la tabla de búsqueda de HW / EM / TF en `SYNTHESIS.md`.

## Catálogo de patrones

| | Mejuri | Missoma | Gorjana | Apple (CO) |
|---|---|---|---|---|
| Disparador desktop | Campo subrayado visible + icono | Campo pequeño visible | Solo icono | Icono en la nav |
| Contenedor desktop | Panel superior a todo el ancho (~400 px) con scrim | Panel superior (~820 px) | Drawer derecho (~600 px), página difuminada | Barra negra empujada desde la nav |
| Contenedor móvil | Pantalla completa | Pantalla completa | Panel a todo el ancho | Pantalla completa oscura |
| Antes de escribir | 5 búsquedas populares | Chips populares + carrusel de tendencias | Vacío | Vacío |
| Autocompletado | Sugerencias + 4 productos | Sugerencias, categorías y páginas + grilla de productos | 10 sugerencias + "Ver todos" | No visto |
| Resultados | Consulta, conteo, filtros, orden, grilla de 4 | No visto | Conteo, filtros, orden | Conteo, pestañas, lista |
| Sin resultados | Nunca (fallback semántico) | Mensaje claro, consulta editable, chips, "También te puede gustar", ayuda | Resultados engañosos | Mensaje grande + tarjetas |

- Autofocus al abrir (Mejuri, Missoma). Botón de borrar visible con texto.
- ARIA: Missoma usa el combobox completo (`role=combobox`, `aria-expanded`, `aria-controls`, `aria-autocomplete=list`). Mejuri usa un `role=dialog` de Radix (trampa de foco y Esc).
- Nadie usa `enterkeyhint="search"`. No se vio un bottom drawer en ningún sitio. No se observaron búsquedas recientes.

## Investigación (Baymard, NN/g, W3C)

- Un campo visible en lugar de un enlace subió el uso de la búsqueda un 91 % ([NN/g](https://www.nngroup.com/articles/search-visible-and-simple/)).
- En móvil un icono solo es aceptable en un catálogo enfocado, con un control de envío visible ([Baymard](https://baymard.com/blog/search-bar-ui), [envío en móvil](https://baymard.com/blog/mobile-search-submit-button)).
- Autocompletado ([Baymard](https://baymard.com/blog/autocomplete-design)): ≤10 sugerencias en desktop y 4–8 en móvil; resaltar la parte predicha, no la escrita; separar sugerencias de categoría; flechas con vuelta; atenuar la página.
- El 56 % de los sitios no cubre las búsquedas reales; sinónimos y consultas no-producto (envíos, garantía) fallan con frecuencia ([Baymard](https://baymard.com/blog/ecommerce-search-query-types)).
- Sin resultados ([Baymard](https://baymard.com/blog/no-results-page), [NN/g](https://www.nngroup.com/articles/search-no-results-serp/)): decirlo claro en el cuerpo, consulta editable, categorías relacionadas, más vendidos y contacto directo.
- Combobox accesible: [W3C APG](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/).
- vaul con teclado: el input enfocado empuja el drawer y la prevención de scroll falla con autofocus ([vaul](https://monetr.github.io/vaul/documentation/inputs)); iOS Safari desplaza el viewport.

## Línea base recomendada (50–300 productos)

**Obligatorio**
1. Disparador: icono en móvil; en desktop, campo visible o etiqueta "Buscar".
2. Autofocus, `enterkeyhint="search"`, Esc cierra, X visible.
3. Antes de escribir: 5–6 búsquedas populares curadas por categoría.
4. Autocompletado: ~5 sugerencias (4–6 en móvil), sin distinguir acentos ni mayúsculas, categorías separadas de productos.
5. 3–4 productos en vivo con imagen, nombre y precio.
6. Teclado y ARIA de combobox (APG).
7. Página `/search`: consulta, conteo, grilla y filtros existentes.
8. Sin resultados: mensaje claro, consulta editable, categorías, destacados y WhatsApp. No mostrar resultados que no coinciden salvo bajo "Quizá te interese".

**Deseable**
- Búsquedas recientes en `localStorage`.
- Sinónimos curados (argolla/aro/alianza → anillo; collar → cadena; pendiente → dije; manilla/brazalete → pulsera).
- Buscar contenido no-producto (envíos, garantía, quilataje).

**Contenedor.** Móvil: pantalla completa (Dialog o Sheet `side="top"` a `h-dvh`), no un drawer de vaul. Desktop: panel superior a todo el ancho con scrim.

## Tecnología (respeta SSG estricto)

- **Fase 1:** índice generado en el build (`src/pages/search-index.json.ts`) y consultado en el navegador. Candidato: Orama (stemming en español, tolerancia a errores, híbrido); alternativas MiniSearch o Fuse.js. Pagefind no tolera errores de tipeo ([issue #756](https://github.com/CloudCannon/pagefind/issues/756)). Validar con un spike de ~50 productos y 20 consultas.
- **Embeddings:** no valen la pena a ~300 productos; el modelo multilingüe más pequeño pesa 118 MB ([e5-small](https://huggingface.co/Xenova/multilingual-e5-small/tree/main/onnx)).
- **Fase 2 (solo si hay muchas búsquedas sin resultado):** Meilisearch con su plugin oficial para Strapi ≥5.45 ([plugin](https://github.com/meilisearch/strapi-plugin-meilisearch)) y búsqueda híbrida con embedders. Requiere un servidor en tiempo de ejecución.
