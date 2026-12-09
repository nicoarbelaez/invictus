export { StrapiError, StrapiConnectionError, isStrapiError, isStrapiErrorOf } from './client'
export { getSiteSettings } from './site-settings'
export type { SiteSettings, BannerSlide } from './site-settings'
export { oncePerBuild } from './once-per-build'
export type {
  StrapiImageFormat,
  StrapiMedia,
  ComponentesEnlace,
  ComponentesMarca,
  ComponentesMetadatos,
  ComponentesCarruselDeBanner,
  StrapiPagination,
  StrapiListResponse,
  StrapiSingleResponse,
  Global,
  Producto,
  Reel,
} from './strapi.generated'
