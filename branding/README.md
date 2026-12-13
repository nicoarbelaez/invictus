# Invictus Joyería · Marca

La guía visual completa está en **`guia-de-marca.html`**, que se abre en cualquier navegador, y en **`guia-de-marca.png`**, una imagen para compartir. Este archivo solo explica qué hay en cada carpeta.

## Carpetas

```
logo/svg/      Logos vectoriales: escalan sin perder calidad (web, imprenta, grabado)
logo/png/      Los mismos logos en imagen con fondo transparente, a 512, 1024 y 2048 px de ancho
favicon/       Íconos del sitio y de la app (pestaña del navegador, iPhone, Android)
tipografia/fuentes/   Fuentes de la marca y sus licencias (gratuitas, licencia OFL)
pruebas/       Imagen de referencia del logo en el header (`navbar-logo-final.png`)
```

## Qué archivo usar

| Pieza | Qué es | Para qué |
|---|---|---|
| `imagotipo-horizontal` | Lobo + nombre, uno al lado del otro | Logo principal: header, firmas, banners |
| `imagotipo-vertical` | Lobo arriba y nombre abajo | Formatos cuadrados: redes, empaques, etiquetas |
| `isotipo` | Solo el lobo | Avatar, sellos, grabado, espacios chicos |
| `logotipo` | Solo el nombre | Cuando el lobo ya aparece cerca |
| `logotipo-simple` | INVICTUS con la luna, sin "JOYERÍA" | Espacios horizontales muy chicos (bajo 13 px de letra) |

**Header (navbar):** usa `logotipo` en escritorio y en celular. En escritorio va con INVICTUS a 19 px de letra (logo de ~36 px de alto, "JOYERÍA" a 8 px) y en celular a 15 px (logo de ~29 px de alto). Las pruebas están en `pruebas/`.

| Versión | Fondo |
|---|---|
| `-color` | Claro (la preferida) |
| `-negro` | Claro, impresión a una tinta (sellos, grabado) |
| `-color-oscuro` | Oscuro |
| `-blanco` | Oscuro o fotos |

Las versiones para fondo oscuro no son el logo "volteado a blanco". El lobo conserva la luz natural (cara iluminada, ojos y nariz oscuros) y las letras son un poco más finas y más separadas, para compensar el brillo del blanco. Como el isotipo no lleva dorado, `isotipo-blanco` e `isotipo-color-oscuro` son el mismo archivo.

## Colores

| Nombre | HEX | RGB | Uso |
|---|---|---|---|
| Oro Invictus | `#C29B40` | 194, 155, 64 | Luna, líneas, antetítulos. Nunca en texto largo |
| Negro cálido | `#14110F` | 20, 17, 15 | Texto, logo, fondos oscuros |
| Hueso | `#F5F3EF` | 245, 243, 239 | Fondos claros, texto sobre oscuro |
| Blanco | `#FFFFFF` | 255, 255, 255 | Tarjetas, logo blanco |

## Tipografía

- **Títulos: Cormorant Garamond.** Para portadas, colecciones y nombres de producto. Siempre a partir de 22 px.
- **Texto: Geist.** Para párrafos, precios, botones, menú y formularios. Es la que ya usa la tienda.
- **Marcellus** solo se incluye como referencia de la letra del logo. No se usa para escribir textos.

Jerarquía en escritorio, con escala 1,25 sobre una base de 16 px:

| Nivel | Fuente | Tamaño |
|---|---|---|
| Antetítulo | Geist | 13 px |
| Título 1 | Cormorant | 61 px |
| Título 2 | Cormorant | 39 px |
| Título 3 | Cormorant | 25 px |
| Precio | Geist | 20 px |
| Texto | Geist | 16 px |
| Botón | Geist | 13 px |
| Nota | Geist | 13 px |

En celular la escala baja a 1,2, así que el Título 1 queda en 33 px.

## Reglas rápidas

- Alrededor del logo deja libre un espacio igual a la altura de la luna.
- Tamaños mínimos:
  - Imagotipo horizontal: 140 px de ancho en pantalla, 35 mm impreso.
  - Isotipo: 24 px en pantalla, 8 mm impreso.
- No estirar, rotar ni recolorear el logo.
- No invertir el lobo a mano: para fondos oscuros usa la versión `-color-oscuro` o `-blanco`.
