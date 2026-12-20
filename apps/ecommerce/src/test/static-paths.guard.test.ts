import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * `astro dev` caches whatever `getStaticPaths` returns until the dev server restarts. If it carries
 * CMS data in `props` and the CMS fails once (safeCms falls back to []), every page of that route
 * keeps the empty data ("No hay piezas con estos filtros" on all categories). So CMS data must be
 * loaded in the page body, where dev refetches on each request and builds dedupe with oncePerBuild.
 */
// vitest runs from apps/ecommerce (import.meta.url is not a file: URL under jsdom)
const PAGES_DIR = join(process.cwd(), 'src/pages')

// Dynamic product routes still need the product list to build their `params` (one page per slug).
const MAY_LIST_PRODUCTS_FOR_PARAMS = new Set(['products/[slug].astro'])

const CMS_PRODUCT_CALLS = /\b(getProducts|getProductsByCategory|getProductBySlug)\b/
const DATA_PROP_KEYS = /[{,]\s*(product|products|related|suggested|all|items)\s*[,}:]/

function astroFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return astroFiles(path)
    return name.endsWith('.astro') ? [path] : []
  })
}

function getStaticPathsBody(source: string): string | null {
  const start = source.indexOf('export async function getStaticPaths')
  if (start === -1) return null
  const end = source.indexOf('\n}', start)
  return source.slice(start, end === -1 ? undefined : end + 2)
}

const routes = astroFiles(PAGES_DIR)
  .map((file) => ({
    route: relative(PAGES_DIR, file).replaceAll('\\', '/'),
    body: getStaticPathsBody(readFileSync(file, 'utf8')),
  }))
  .filter((r): r is { route: string; body: string } => r.body !== null)

describe('getStaticPaths data loading', () => {
  it('finds the dynamic routes it is supposed to guard', () => {
    expect(routes.map((r) => r.route).sort()).toEqual(
      expect.arrayContaining([
        'category/[category]/index.astro',
        'category/[category]/[sub].astro',
        'products/[slug].astro',
      ])
    )
  })

  it.each(routes)('$route does not ship CMS data through props', ({ body }) => {
    expect(body).not.toMatch(DATA_PROP_KEYS)
  })

  it.each(routes)('$route only lists products when it needs them for params', ({ route, body }) => {
    if (MAY_LIST_PRODUCTS_FOR_PARAMS.has(route)) return
    expect(body).not.toMatch(CMS_PRODUCT_CALLS)
  })
})
