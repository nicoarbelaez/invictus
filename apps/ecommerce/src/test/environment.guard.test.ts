import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * The storefront runs in several environments (local, staging, production), each with its own
 * domain, and it has no mock mode. Both must stay out of the source: the domain comes from
 * SITE_URL (.env / build args) and the CMS is always the data source.
 */
const APP = process.cwd() // vitest runs from apps/ecommerce
const SOURCE_EXT = /\.(ts|tsx|astro|mjs)$/

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return files(path)
    return SOURCE_EXT.test(name) ? [path] : []
  })
}

const isTestSupport = (path: string) => /\.test\.|[\\/]src[\\/]test[\\/]/.test(path)

const shipped = [
  ...files(join(APP, 'src')).filter((f) => !isTestSupport(f)),
  join(APP, 'astro.config.mjs'),
]
const read = (path: string) => readFileSync(path, 'utf8')
const rel = (path: string) => relative(APP, path).replaceAll('\\', '/')

describe('environment guard', () => {
  it('finds the source files it is supposed to scan', () => {
    expect(shipped.length).toBeGreaterThan(30)
  })

  it('never hardcodes the storefront or CMS domain in the source', () => {
    // The developer credit link in the footer (arbelaeznicolas.dev) is content, not an environment.
    const offenders = shipped.filter((f) =>
      /(invictus|cmsinvictus)\.arbelaeznicolas\.dev|invictusjoyas\.com/.test(read(f))
    )
    expect(offenders.map(rel)).toEqual([])
  })

  it('has no mock mode anywhere: no CMS_MOCK, no empty repository, no mock reels', () => {
    const offenders = shipped.filter((f) =>
      /CMS_MOCK|MOCK_REELS|emptyProductRepository/.test(read(f))
    )
    expect(offenders.map(rel)).toEqual([])
    expect(existsSync(join(APP, 'src/features/product/repository/empty.repository.ts'))).toBe(false)
  })

  it('reads the site url from the env schema', () => {
    expect(read(join(APP, 'astro.config.mjs'))).toMatch(/SITE_URL:\s*envField/)
  })

  it('documents SITE_URL and no mock in .env.example, and the Docker build takes SITE_URL', () => {
    const example = read(join(APP, '.env.example'))
    expect(example).toMatch(/^SITE_URL=/m)
    expect(example).not.toMatch(/CMS_MOCK/)
    const docker = read(join(APP, 'Dockerfile'))
    expect(docker).toMatch(/ARG SITE_URL/)
    expect(docker).not.toMatch(/CMS_MOCK/)
  })
})
