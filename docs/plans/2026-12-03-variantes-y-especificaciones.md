# Plan: variantes y especificaciones por tipo de joya

Estado: propuesta, sin implementar.

## Diagnóstico

En `/products/cadena-gucci-50` las especificaciones no cambian al elegir otro largo:

1. **UI:** `product-info.tsx` renderiza `<Specs product={product} />` (producto base, no la variante `selected`). `formatProductMeta(product)` tiene el mismo problema.
2. **Esquema:** `ProductVariantSchema` solo tiene `id, name, sku, price, discount, images, active`. No puede expresar largo, talla ni peso. `withVariant` solo cambia id, título y precio.
3. **CMS:** `toDomain` (`cms.repository.ts`) pide `Variantes`, `Dimensiones` y `Gemas`, pero no los mapea. Con datos reales no habría selector ni medidas.
4. **Strapi:** `joyeria.variante` guarda la medida como texto (`TallaOLargo`) y no tiene peso. Usa `PrecioAdicional` (diferencia), mientras Zod usa `price` (valor final).

## Esquema actual (resumen)

    Product: id, slug, title, description, shortDescription?, images[], price, discount?,
             metal?, gemstone?, measurement?, commercial?, trust?, variants?[],
             category?, categoryLabel?, collection?, tags?
    metal: material, color, karat, weightGrams?
    measurement: length | diameter | ring-size | dimensions (una sola medida)
    variant: id, name, sku?, price?, discount?, images?, active?

Fuente: `apps/ecommerce/src/features/product/domain/product.schema.ts`.

## Especificaciones por tipo (propuesta, validar con el negocio)

| Tipo | Cambia por variante | Fijas del producto |
| --- | --- | --- |
| anillo | talla, diámetro interno, peso | ancho, grosor |
| cadena | largo, peso | tejido, ancho, broche |
| pulsera_manilla | largo, peso | tejido, ancho, broche |
| tobillera (nuevo) | largo, peso | tejido, ancho, broche |
| manilla_tejida (nuevo) | largo, color del hilo | material del hilo, ajustable, ancho |
| topo (nuevo) | diámetro, peso | tipo de cierre |
| candonga (nuevo) | diámetro, peso | grosor, tipo de cierre |
| candonga_arete (existente, otros aretes) | alto, peso | ancho, cierre |
| dije | alto, ancho, peso | argolla |
| broche (nuevo): de oro, candado o reasa | alto y ancho, peso | tipo de broche (`candado`, `reasa`) |
| set_juego, reloj, otro | peso | sin medidas hasta tener un caso real |

Comunes a todos: material, color, ley, piedra, referencia (SKU). Cualquier medida puede quedar fija si no varía.

El tipo sale de `TipoJoya`, no de la categoría: un producto puede tener varias categorías.

`candonga_arete` no se elimina ni se renombra: puede haber datos cargados con ese valor.

## Patrón: registro de tipos

Cada tipo se declara como datos en un solo archivo (`domain/product-types.ts`). La ficha no tiene `if` ni `switch` por tipo.

    // Un campo se define una vez: etiqueta y formato.
    const FIELDS = {
      lengthCm:   { label: 'Largo',    format: (v) => `${v} cm` },
      diameterMm: { label: 'Diámetro', format: (v) => `Ø ${v} mm` },
      // ...
    }

    // Un tipo es una entrada: qué campos usa y cuál elige el cliente.
    const PRODUCT_TYPES = {
      cadena: { label: 'Cadena', fields: ['lengthCm', 'widthMm', 'weave', 'clasp'], selector: 'lengthCm' },
      topo:   { label: 'Topos',  fields: ['diameterMm', 'closure'], selector: 'diameterMm' },
    } satisfies Record<ProductType, ProductTypeDefinition>

De este registro salen:

- Las filas de especificaciones y su orden.
- La etiqueta del selector de variantes.
- La validación: un `superRefine` en Zod rechaza campos que el tipo no declara.

Agregar un tipo: añadir el valor al enum de Strapi y una entrada al registro. TypeScript falla si falta la entrada.
Agregar un campo nuevo: una entrada en `FIELDS`, el atributo en Zod, en Strapi y en el mapper.

No se usan clases ni una jerarquía por tipo: los tipos solo difieren en datos.

## Esquema propuesto

    const MeasuresSchema = z.strictObject({
      ringSize, innerDiameterMm, lengthCm, diameterMm,
      widthMm, heightMm, thicknessMm, bailMm,   // números positivos
    }).partial()

    Product:  type, measures?, weave?, clasp?, closure?, threadMaterial?, adjustable?
    Variant:  + measures?, weightGrams?, color?, threadColor?, stockQuantity?

Regla única, en `withVariant`: el valor de la variante gana; si falta, se hereda del producto.
`measures` se mezcla campo por campo.

No se propone un sistema genérico de atributos (clave/valor) editable desde el CMS: se perdería la validación.

## Categorías no principales

Los broches (candado y reasa) van en una sola categoría, secundaria. El modelo de broche es un atributo, no otra categoría. `TipoBroche` en Strapi ya tiene `reasa`; falta agregar `candado`. Hoy una sola lista (`getCategories`) alimenta el menú, el pie, el mosaico del inicio y las páginas de categoría.

- Añadir `Principal` (boolean, por defecto `true`) a `categoria` en Strapi y a `ProductCategoryInfo`.
- Menú y mosaico del inicio muestran solo las principales.
- La categoría secundaria conserva su página `/category/...`.
- Por decidir: desde dónde se llega a ella (propuesta: un enlace en el pie).

## Metal

`ProductMetalSchema` solo admite oro y `mapMetal` convierte cualquier material en oro, así que una pieza de plata o acero se mostraría como oro. Corregir antes de conectar el CMS; las manillas tejidas además pueden no tener metal.

## Fases

1. **Corregir la ficha con mocks.** Ampliar la variante, extender `withVariant`, pasar `selected` a `Specs` y al resumen, completar `mock.data.ts`. Prueba: al elegir 60 cm cambian largo, peso, SKU y precio.
2. **Registro de tipos.** `product-types.ts`, `type`, `measures` y metal no solo oro y categoría `Principal`. Prueba: cada tipo muestra solo sus filas.
3. **Strapi.** Añadir campos numéricos a `joyeria.variante` y `joyeria.dimensiones` (solo agregar; no borrar `TallaOLargo` sin revisar los datos cargados). Luego `pnpm cms:types`.
4. **Mapper.** Mapear `Variantes`, `Dimensiones`, `Gemas`, SKU y `TipoJoya`; precio de variante = `Precio` + `PrecioAdicional`. Validar con `ProductSchema.safeParse` en el build para que un dato mal cargado falle con el nombre del producto.

Todo sigue siendo SSG: las variantes viajan en el HTML y la isla solo cambia la selección.

## Preguntas abiertas

1. ¿La tabla coincide con lo que mide y publica el negocio?
2. ¿El peso se conoce por cada variante?
3. ¿Habrá pronto productos con color y talla a la vez?
4. ¿Cómo se manejan los sets, que combinan varias piezas?
