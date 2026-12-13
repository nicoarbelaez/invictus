# Síntesis de referencias — joyería en Cali

Referencias: [Napoleone](napoleone/analysis.md) (N), [Essential Gold](essentialgold/analysis.md) (EG), [VIP Joyería 18K](vipjoyeria18k/analysis.md) (VIP), [Platería Ramírez](plateriaramirez/analysis.md) (PR, 2026-12-09).

## Referencias de alto peso — REVISADAS (2026-12-13)

Prioridad **alta**: pesan más que las referencias locales en marca, header/logo, tipografía, tono premium y búsqueda. Análisis en `harrywinston/`, `tiffany/`, `embrell/`.

| Referencia | URL | Prioridad | Estado |
|---|---|---|---|
| Harry Winston (HW) — alta joyería | https://www.harrywinston.com/en/high-jewelry | Alta | Revisada (resultados de búsqueda no cargaron en headless) |
| Tiffany & Co. (TF) | https://www.international.tiffany.com | Alta | Bloqueada (403); solo inicio vía Wayback |
| Embrell (EM) | https://www.embrell.com/es | Alta | Revisada; la búsqueda más completa |

**Header y logo.** El logo manda y los iconos son discretos. HW: wordmark 300×27 px (120 px móvil), header 70 px, transparente → azul sólido al abrir menú/búsqueda. TF: wordmark enorme ~635×70 px. EM: logo 200×81 px a la izquierda, ~100 px centrado en móvil.

**Tipografía.** HW: Williams Caslon (títulos, nav en mayúsculas con 2.1 px de tracking) + Franklin Gothic. EM: serif tipo New York + Nunito Sans. TF: Santral (sans).

### Búsqueda — comparación

| Aspecto | HW | EM | TF |
|---|---|---|---|
| Disparador | Lupa sin etiqueta, derecha | Lupa entre cuenta y carrito; móvil a la izquierda | Lupa a la izquierda (no abrió) |
| Contenedor | Panel superior con fondo difuso; móvil tipo drawer lateral | Panel superior con scrim; móvil pantalla completa | Sin ver |
| Campo | Subrayado, placeholder serif cursiva, lupa dorada dentro | Relleno gris, lupa dentro, sin borrar | Sin ver |
| Antes de escribir | Nada | 4 categorías con foto (2×2 en móvil) | Sin ver |
| Mientras escribe | Nada | Chips de categoría + tarjetas de producto con precio | Sin ver |
| Resultados | `/search-results`; falló en headless | `/search?q=`: conteo, orden, filtros, grilla de 4 | Sin ver |
| Sin resultados | Una línea de texto | Una línea de texto | Sin ver |
| Teclado | Foco al abrir, Enter, X cierra | Foco al abrir, Enter, X cierra | Sin ver |

**Adoptar.** Panel superior con scrim e input enfocado al abrir; categorías con foto antes de escribir (EM); resultados en vivo con imagen, nombre y precio (EM); página de resultados con conteo, orden y filtros (EM).

**Anti-patrones.** Búsqueda sin ayuda (HW); resultados que dependen de JS y fallan visiblemente (HW); sin-resultados sin salida (EM, HW); tarjetas móviles de una columna demasiado altas (EM); precio saturado de badges (EM).

**Oportunidades.** Búsquedas populares junto a las categorías; sin-resultados con categorías, WhatsApp y destacados; sugerencias en español con resaltado; búsquedas recientes (nadie las muestra).

**Pendiente.** Tiffany desde un navegador real; resultados reales y ficha de HW; hover, menú móvil y filtros de EM.
Pendiente: estados hover, menú móvil y drawer de filtros no revisados; inicio de Napoleone no capturado. Algunas medidas salen de capturas, no de estilos computados (gap de EG, proporción de imagen de VIP, gap de columnas de N).

## Convenciones del mercado (adoptar)
- WhatsApp flotante en todas las páginas (N, EG, VIP).
- Imagen de producto con proporción fija y nombre descriptivo (N, EG, VIP).
- Botones píldora (EG, VIP).
- Tiendas físicas en Cali visibles como prueba de confianza (N en la tarjeta, VIP en el inicio).
- Medios de pago locales y financiación: Addi, Sistecrédito, PSE (N, VIP).
- "Cargar más" en lugar de paginación (EG, VIP).
- Grilla de 4 columnas en desktop y 2 en móvil (N, VIP).

## Categorías, footer y franja de beneficios (2026-12-09)
- **Muchas categorías:** VIP muestra 14 fotos en grilla de 3 columnas (~4 viewports, demasiado). PR usa dos niveles: fila de 6 íconos para todas + solo 3 con foto grande (~1 viewport), etiqueta debajo sobre fondo sólido; ~40 categorías más solo en el mega-menú, sin "ver todas". En móvil PR pasa los íconos a 3×2 y las fotos a un carrusel que se ve roto. Ninguno usa texto legible sobre la foto (VIP pone la etiqueta centrada sobre la imagen, casi ilegible).
- **Footer:** separado de la última sección por **cambio de fondo**: VIP azul oscuro, PR crema sobre página blanca. Ambos con íconos sociales en el footer (VIP círculos con borde, PR oficiales a color ~40 px). PR: logo + 4 columnas (Productos, Empresa/legales, Información, Sigue en contacto con boletín). Ninguno de los dos muestra medios de pago en el footer.
- **Franja de beneficios:** VIP, justo antes del footer: 4 ítems ícono + título + línea, fondo gris claro, sin título de sección. PR no tiene.

## Diferenciadores
- Mensaje de WhatsApp precargado con la URL del producto (EG).
- Gramos, medida y ley del oro en el nombre (N).
- Fotos de la pieza puesta, que muestran la escala (VIP).
- Banner y FAQ que explican el material y la garantía (VIP).
- Fotografía de ambiente con serif display (EG).

## Anti-patrones
- Urgencia falsa y descuentos mínimos en todo (VIP).
- Tres íconos y un botón por tarjeta (N).
- Ocultar el precio (EG).
- 1 columna en móvil (EG).
- Ficha vacía (EG) o sobrecargada (N).
- Emojis y texto de 12 px en el menú (VIP).
- Dos CTA que compiten (VIP, N).

## Oportunidades
- Ninguno combina precio visible con cierre por WhatsApp. Invictus puede tener un solo botón "Pedir por WhatsApp" con mensaje que incluya producto, variante, precio y URL.
- Ninguno tiene filtros útiles por material, ley o precio en móvil.
- Ninguno resume en la ficha los datos de confianza: peso, ley, certificado o garantía, tiempo de entrega en Cali.

## Orden recomendado para el inicio
1. Barra corta con un solo mensaje (VIP).
2. Header limpio sin emojis.
3. Hero con un CTA (VIP).
4. Categorías en mosaico (VIP).
5. Destacados con 4 productos (VIP, N).
6. Material y garantía (VIP).
7. Reseñas (N, VIP).
8. Tienda o showroom en Cali (VIP, N).
9. Instagram (N, VIP).
10. Footer con horario y WhatsApp (EG).

## Ficha recomendada
- Galería con miniaturas y foto en uso (VIP).
- Título con peso, medida y ley (N).
- Precio visible, variantes en píldoras (VIP).
- Un solo CTA "Pedir por WhatsApp" con mensaje precargado (EG).
- Garantías con ícono debajo del CTA (N).
- Especificaciones en acordeón (N).
- FAQ (VIP).
- Barra fija inferior en móvil con el CTA de WhatsApp (VIP).

## Tarjeta de producto recomendada
- Imagen 1:1 o 4:5 con fondo consistente; segunda imagen en uso al pasar el cursor (N, VIP).
- Nombre en 2 líneas con gramos y ley (N).
- Precio en 16–18 px (N).
- Como máximo un badge (Nuevo o Agotado).
- Sin botón en la tarjeta: toda la tarjeta es el enlace (EG).
- Favorito opcional; sin vista rápida ni comparar.
