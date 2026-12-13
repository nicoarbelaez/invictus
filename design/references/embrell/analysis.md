# Embrell — /es (2026-12-13)

**Contexto.** Joyería semifina bañada en oro (Shopify), gama media, compradores de moda y regalo. Precios en Rs. (India) con descuentos en casi todo.

**Primer pliegue.** Barra negra de anuncios (idioma, "Club de élite"); hero carrusel a sangre con 5 puntos, titular serif grande y 2 CTA blancos; header transparente. Pop-up de reseñas y botón redondo de WhatsApp abajo a la izquierda.

**Orden de secciones.** Hero → estados de ánimo → carrusel más vendidos → banner editorial → regalos → testimonio → video/imagen editorial → 4 categorías → sostenibilidad → materiales → banner de marca → blog → franja de beneficios (envío gratis, 5.0 estrellas, gift cards, sostenibilidad) → footer.

**Componentes.**
- Header: logo izquierda 200×81 px, nav de texto central ~14 px, iconos cuenta/búsqueda/carrito a la derecha. Móvil: hamburguesa + búsqueda a la izquierda, logo centrado ~100 px, cuenta + carrito a la derecha.
- Tarjeta: imagen cuadrada en blanco, nombre centrado; precio actual + tachado + "Oferta" en rojo; badge rojo "NN % de descuento" arriba izquierda; corazón arriba derecha.
- Listado: columna de filtros a la izquierda (Agotado, rango de precio, Materiales) con toggle "Filtro"; "Encontramos N resultados" + orden Relevancia; grilla de 4; banner de categoría arriba.
- Ficha: breadcrumb, etiqueta de colección, H1 serif 34 px, precio rojo + tachado + estrellas; fila de 3 iconos de confianza (envío y devoluciones, empaque de regalo, garantía 2 años); puntos de lealtad; swatches de color; "AÑADIR AL CARRITO" outline + "COMPRAR AHORA" negro + corazón; fecha estimada de entrega; acordeones (Descripción, Envíos y devoluciones).

**Tokens (computados).** Nunito Sans 15/24 px `#5C5C5C`; títulos serif tipo New York/Iowan (H2 60/78, H3 27, H1 ficha 34) en `#171717`; rojo de marca ~`#9E0016`, badge ~`#B3170F`; botones negros radio 3 px; franja de beneficios `#EFF4F4`.

**Búsqueda.**
- Disparador: icono entre cuenta y carrito; en móvil a la izquierda junto a la hamburguesa.
- Contenedor: desktop, panel superior blanco con scrim oscuro, campo centrado ~650 px, X a la derecha; móvil, pantalla completa con X arriba a la derecha.
- Campo: relleno gris claro (~47 px, sin borde), lupa dentro a la derecha, placeholder "Buscar en nuestra tienda", sin botón de borrar.
- Antes de escribir: 4 categorías con foto grande (2×2 en móvil, 4 en fila en desktop).
- Mientras escribe: línea "Sugerencias:" con chips de categoría ("anillo" → "Anillos") y tarjetas de producto en vivo (badge, imagen, nombre, precio, tachado, Oferta), 4 por fila; en móvil una tarjeta grande por fila con flechas. Sin resaltado ni "ver todo".
- Resultados: `/search?q=` con el campo arriba, "Encontramos 39 resultados", orden Relevancia, filtros a la izquierda, grilla de 4 con corazones.
- Sin resultados: una línea "No se han encontrado resultados para …" y nada más.
- Foco al abrir, Enter → página de resultados, X cierra.

**Funciona.** Categorías visuales antes de escribir; resultados en vivo con precio; búsqueda en el mismo lugar en todas las páginas; iconos de confianza junto al precio.

**Débil.** Precio saturado (tachado + Oferta + badge) y tono promocional; sin-resultados sin recuperación; tarjetas móviles del overlay muy altas.

**Sin revisar.** Resultados y sin-resultados móviles (guardados, no vistos); columnas/gap del listado medidos por captura; hover.
