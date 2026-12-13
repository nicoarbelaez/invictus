# Harry Winston — /en/high-jewelry (2026-12-13)

**Contexto.** Alta joyería editorial, sin precios ni carrito. Objetivo: agendar visita al salón.

**Primer pliegue.** Logo sobre degradado, H1 serif "High Jewelry" y una línea fina. Las imágenes lazy no cargaron en la captura.

**Secciones.** Intro → bloques de colección (nombre, una línea, botón outline DISCOVER) → "Find a Salon" dividido con imagen → newsletter gris claro → footer azul marino (Services, Corporate, Legal, Social).

**Header.**
- Hamburguesa a la izquierda, lupa a la derecha, wordmark blanco centrado.
- Logo 300×27 px desktop, 120 px de ancho en móvil; header de 70 px en ambos.
- Transparente sobre degradado; azul marino sólido al abrir búsqueda o menú.
- Menú móvil: slide-over con ítems serif grandes con tracking y chevrons; debajo Salon Locator, Appointment, Assistance con iconos outline.

**Tokens (computados).**
- Williams Caslon Text (títulos, nav); Franklin Gothic (cuerpo).
- H1 50/68 px, H2–H3 42/54 px, cuerpo 15 px; nav 18 px mayúsculas, tracking 2.1 px.
- Botón: 15 px mayúsculas serif, tracking 0.8 px, radio 0, borde dorado 1 px, texto `rgb(118,109,66)`, 50 px de alto.
- Texto `#383838`, tinta `#1E2939`, azul marino footer/búsqueda, dorado ~`#B8A15A`.

**Búsqueda.**
- Disparador: lupa sin etiqueta a la derecha; se convierte en X en el mismo lugar.
- Contenedor: panel superior blanco bajo el header azul, página difuminada detrás; en móvil parece drawer lateral.
- Campo: subrayado, ~325 px, centrado; placeholder serif en cursiva; lupa dorada dentro; label flotante pequeña al escribir.
- Antes de escribir: nada. Mientras escribe: sin sugerencias. Enter → `/search-results#…q=`.
- Resultados: en headless mostró placeholders sin renderizar y la grilla vacía (falla de JS); no se vieron resultados reales ni filtros.
- Foco al abrir, Enter envía, X cierra.

**Funciona.** Wordmark como marca; paleta azul/dorado/blanco disciplinada; botones outline dorados finos; búsqueda calmada.

**Débil.** Búsqueda sin ayuda antes ni durante la escritura; resultados dependientes de JS que fallan visiblemente; colecciones sin navegación de producto.

**Sin capturar.** Imágenes lazy, resultados reales, sin-resultados real, ficha de producto.
