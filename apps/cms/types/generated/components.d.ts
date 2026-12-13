import type { Schema, Struct } from '@strapi/strapi'

export interface CatalogoPiedra extends Struct.ComponentSchema {
  collectionName: 'components_catalogo_piedras'
  info: {
    displayName: 'Piedra'
    icon: 'crown'
  }
  attributes: {
    Cantidad: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 1
        },
        number
      >
    Color: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 30
      }>
    Corte: Schema.Attribute.Enumeration<
      [
        'Brillante redondo',
        'Esmeralda',
        'Princesa',
        'Oval',
        'Gota',
        'Marquesa',
        'Baguette',
        'Cushion',
      ]
    >
    Piedra: Schema.Attribute.Enumeration<
      [
        'Diamante natural',
        'Diamante de laboratorio',
        'Esmeralda',
        'Zafiro',
        'Rub\u00ED',
        'Circonia',
        'Perla',
        'Moissanita',
      ]
    > &
      Schema.Attribute.Required
    Quilates: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
  }
}

export interface CatalogoVarianteAlto extends Struct.ComponentSchema {
  collectionName: 'components_catalogo_variante_altos'
  info: {
    displayName: 'Variante por alto'
    icon: 'shoppingCart'
  }
  attributes: {
    Activa: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>
    AltoMm: Schema.Attribute.Decimal &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    AnchoMm: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    ColorMetal: Schema.Attribute.Enumeration<['Amarillo', 'Blanco', 'Rosa']>
    Imagenes: Schema.Attribute.Media<'images' | 'videos', true>
    Nombre: Schema.Attribute.String
    PesoGramos: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Precio: Schema.Attribute.BigInteger &
      Schema.Attribute.SetMinMax<
        {
          min: '1'
        },
        string
      >
    Referencia: Schema.Attribute.String
    Stock: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
  }
}

export interface CatalogoVarianteDiametro extends Struct.ComponentSchema {
  collectionName: 'components_catalogo_variante_diametros'
  info: {
    displayName: 'Variante por di\u00E1metro'
    icon: 'shoppingCart'
  }
  attributes: {
    Activa: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>
    ColorMetal: Schema.Attribute.Enumeration<['Amarillo', 'Blanco', 'Rosa']>
    DiametroMm: Schema.Attribute.Decimal &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Imagenes: Schema.Attribute.Media<'images' | 'videos', true>
    Nombre: Schema.Attribute.String
    PesoGramos: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Precio: Schema.Attribute.BigInteger &
      Schema.Attribute.SetMinMax<
        {
          min: '1'
        },
        string
      >
    Referencia: Schema.Attribute.String
    Stock: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
  }
}

export interface CatalogoVarianteLargo extends Struct.ComponentSchema {
  collectionName: 'components_catalogo_variante_largos'
  info: {
    displayName: 'Variante por largo'
    icon: 'shoppingCart'
  }
  attributes: {
    Activa: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>
    ColorMetal: Schema.Attribute.Enumeration<['Amarillo', 'Blanco', 'Rosa']>
    Imagenes: Schema.Attribute.Media<'images' | 'videos', true>
    LargoCm: Schema.Attribute.Decimal &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Nombre: Schema.Attribute.String
    PesoGramos: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Precio: Schema.Attribute.BigInteger &
      Schema.Attribute.SetMinMax<
        {
          min: '1'
        },
        string
      >
    Referencia: Schema.Attribute.String
    Stock: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
  }
}

export interface CatalogoVarianteManilla extends Struct.ComponentSchema {
  collectionName: 'components_catalogo_variante_manillas'
  info: {
    displayName: 'Variante de manilla'
    icon: 'shoppingCart'
  }
  attributes: {
    Activa: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>
    ColorHilo: Schema.Attribute.String
    ColorMetal: Schema.Attribute.Enumeration<['Amarillo', 'Blanco', 'Rosa']>
    Imagenes: Schema.Attribute.Media<'images' | 'videos', true>
    LargoCm: Schema.Attribute.Decimal &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Nombre: Schema.Attribute.String
    PesoGramos: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Precio: Schema.Attribute.BigInteger &
      Schema.Attribute.SetMinMax<
        {
          min: '1'
        },
        string
      >
    Referencia: Schema.Attribute.String
    Stock: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
  }
}

export interface CatalogoVarianteOpcion extends Struct.ComponentSchema {
  collectionName: 'components_catalogo_variante_opcions'
  info: {
    displayName: 'Opci\u00F3n'
    icon: 'shoppingCart'
  }
  attributes: {
    Activa: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>
    ColorMetal: Schema.Attribute.Enumeration<['Amarillo', 'Blanco', 'Rosa']>
    Imagenes: Schema.Attribute.Media<'images' | 'videos', true>
    Nombre: Schema.Attribute.String & Schema.Attribute.Required
    PesoGramos: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Precio: Schema.Attribute.BigInteger &
      Schema.Attribute.SetMinMax<
        {
          min: '1'
        },
        string
      >
    Referencia: Schema.Attribute.String
    Stock: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
  }
}

export interface CatalogoVarianteTalla extends Struct.ComponentSchema {
  collectionName: 'components_catalogo_variante_tallas'
  info: {
    displayName: 'Variante por talla'
    icon: 'shoppingCart'
  }
  attributes: {
    Activa: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>
    ColorMetal: Schema.Attribute.Enumeration<['Amarillo', 'Blanco', 'Rosa']>
    DiametroInternoMm: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Imagenes: Schema.Attribute.Media<'images' | 'videos', true>
    Nombre: Schema.Attribute.String
    PesoGramos: Schema.Attribute.Decimal &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Precio: Schema.Attribute.BigInteger &
      Schema.Attribute.SetMinMax<
        {
          min: '1'
        },
        string
      >
    Referencia: Schema.Attribute.String
    Stock: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 0
        },
        number
      >
    Talla: Schema.Attribute.Decimal &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 14
          min: 3
        },
        number
      >
  }
}

export interface ComponentesBusquedaPopular extends Struct.ComponentSchema {
  collectionName: 'components_componentes_busqueda_populars'
  info: {
    description: 'Texto que se ofrece en el buscador antes de escribir. Debe coincidir con piezas publicadas.'
    displayName: 'B\u00FAsqueda popular'
    icon: 'search'
  }
  attributes: {
    Texto: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 40
      }>
  }
}

export interface ComponentesCarruselDeBanner extends Struct.ComponentSchema {
  collectionName: 'components_componentes_carrusel_de_banners'
  info: {
    description: 'Slide del banner. El texto alternativo viene de Imagen.alternativeText en Media Library. Orden = drag-and-drop.'
    displayName: 'Carrusel de Banner'
    icon: 'slideshow'
  }
  attributes: {
    Enlace: Schema.Attribute.Component<'componentes.enlace', false>
    Imagen: Schema.Attribute.Media<'images' | 'videos'> & Schema.Attribute.Required
    ImagenMovil: Schema.Attribute.Media<'images' | 'videos'>
    Texto: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160
      }>
    TextoBoton: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 30
      }>
    Titulo: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 60
      }>
  }
}

export interface ComponentesEnlace extends Struct.ComponentSchema {
  collectionName: 'components_componentes_enlaces'
  info: {
    description: 'URL del slide y si debe abrirse en una pesta\u00F1a nueva'
    displayName: 'Enlace'
    icon: 'link'
  }
  attributes: {
    AbrirEnNuevaPestana: Schema.Attribute.Boolean &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<false>
    Url: Schema.Attribute.String & Schema.Attribute.Required
  }
}

export interface ComponentesMarca extends Struct.ComponentSchema {
  collectionName: 'components_componentes_marcas'
  info: {
    description: 'Imagotipo/isologo (logo + texto) e isotipo (s\u00EDmbolo)'
    displayName: 'Marca'
    icon: 'crown'
  }
  attributes: {
    Imagotipo: Schema.Attribute.Media<'images'> & Schema.Attribute.Required
    Isotipo: Schema.Attribute.Media<'images'>
  }
}

export interface ComponentesMetadatos extends Struct.ComponentSchema {
  collectionName: 'components_componentes_metadatos'
  info: {
    description: 'T\u00EDtulos y descripci\u00F3n para SEO y metadatos (og, twitter, document title)'
    displayName: 'Metadatos'
    icon: 'search'
  }
  attributes: {
    Descripcion: Schema.Attribute.Text &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160
        minLength: 50
      }>
    TituloCorto: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 40
        minLength: 3
      }>
    TituloLargo: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 70
        minLength: 10
      }>
  }
}

export interface ComponentesRedSocial extends Struct.ComponentSchema {
  collectionName: 'components_componentes_red_socials'
  info: {
    description: 'Perfil social que se muestra en el sitio. Sin cifras de seguidores.'
    displayName: 'Red social'
    icon: 'user'
  }
  attributes: {
    Bio: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 150
      }>
    Nombre: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 40
      }>
    Red: Schema.Attribute.Enumeration<['Instagram', 'TikTok']> & Schema.Attribute.Required
    Usuario: Schema.Attribute.String & Schema.Attribute.Required
  }
}

export interface ComponentesSinonimoBusqueda extends Struct.ComponentSchema {
  collectionName: 'components_componentes_sinonimo_busquedas'
  info: {
    description: 'Palabra que escriben los clientes y la palabra del cat\u00E1logo con la que debe encontrarse (ej. argolla = anillo). Debe existir en los nombres de las piezas.'
    displayName: 'Sin\u00F3nimo de b\u00FAsqueda'
    icon: 'search'
  }
  attributes: {
    Equivale: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 40
      }>
    Palabra: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 40
      }>
  }
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'catalogo.piedra': CatalogoPiedra
      'catalogo.variante-alto': CatalogoVarianteAlto
      'catalogo.variante-diametro': CatalogoVarianteDiametro
      'catalogo.variante-largo': CatalogoVarianteLargo
      'catalogo.variante-manilla': CatalogoVarianteManilla
      'catalogo.variante-opcion': CatalogoVarianteOpcion
      'catalogo.variante-talla': CatalogoVarianteTalla
      'componentes.busqueda-popular': ComponentesBusquedaPopular
      'componentes.carrusel-de-banner': ComponentesCarruselDeBanner
      'componentes.enlace': ComponentesEnlace
      'componentes.marca': ComponentesMarca
      'componentes.metadatos': ComponentesMetadatos
      'componentes.red-social': ComponentesRedSocial
      'componentes.sinonimo-busqueda': ComponentesSinonimoBusqueda
    }
  }
}
