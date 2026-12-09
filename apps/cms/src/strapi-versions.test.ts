import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

/**
 * The production image installs with `npm install` and no lockfile. @strapi/admin was not pinned, so
 * npm pulled a newer one (5.66.0) next to the 5.65.0 the rest of Strapi uses; two admin copies break the
 * panel ("useRBAC must be used within Auth", "invalidatesTags"). These tests keep that from coming back.
 */
const require = createRequire(import.meta.url)
const { findVersionMismatches } = require('../scripts/check-strapi-versions.cjs') as {
  findVersionMismatches: (nodeModulesDir: string) => string[]
}

const read = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8')
const pkg = JSON.parse(read('../package.json')) as { dependencies: Record<string, string> }

// A fake npm tree: pkg('@strapi/admin', '5.66.0') writes <root>/node_modules/@strapi/admin/package.json
function tree(build: (add: (path: string, version: string, deps?: Record<string, string>) => void) => void) {
  const root = mkdtempSync(join(tmpdir(), 'strapi-tree-'))
  const add = (path: string, version: string, deps: Record<string, string> = {}) => {
    const dir = join(root, path)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: path.split('node_modules/').pop(), version, dependencies: deps }))
  }
  build(add)
  return { dir: join(root, 'node_modules'), done: () => rmSync(root, { recursive: true, force: true }) }
}

const strapiDeps = { '@strapi/admin': '5.65.0', '@strapi/core': '5.65.0', '@strapi/design-system': '^2.0.0' }

// Strapi packages that other Strapi packages only list as peers with an open range (^5.0.0): npm installs
// the newest match for them, and their own exact dependencies then drag in a second set of versions.
const PEERS_THAT_MUST_BE_DIRECT = ['@strapi/admin', '@strapi/data-transfer']

test('package.json pins every @strapi package to one exact version and declares the open-range peers', () => {
  const strapi = Object.entries(pkg.dependencies).filter(([name]) => name.startsWith('@strapi/'))
  for (const name of PEERS_THAT_MUST_BE_DIRECT) {
    assert.ok(pkg.dependencies[name], `${name} must be a direct dependency, or npm resolves it from a peer range`)
  }
  for (const [name, range] of strapi) assert.match(range, /^\d+\.\d+\.\d+$/, `${name} must be an exact version, got ${range}`)
  assert.equal(new Set(strapi.map(([, v]) => v)).size, 1, 'all @strapi packages must share one version')
})

test('a consistent tree has no mismatches', () => {
  const t = tree((add) => {
    add('node_modules/@strapi/strapi', '5.65.0', strapiDeps)
    add('node_modules/@strapi/admin', '5.65.0')
    add('node_modules/@strapi/core', '5.65.0')
  })
  assert.deepEqual(findVersionMismatches(t.dir), [])
  t.done()
})

test('reports a top-level @strapi/admin that is newer than the pinned Strapi (the production bug)', () => {
  const t = tree((add) => {
    add('node_modules/@strapi/strapi', '5.65.0', strapiDeps)
    add('node_modules/@strapi/admin', '5.66.0')
    add('node_modules/@strapi/core', '5.65.0')
    add('node_modules/@strapi/strapi/node_modules/@strapi/admin', '5.65.0')
  })
  const found = findVersionMismatches(t.dir)
  assert.equal(found.length, 1)
  assert.match(found[0], /@strapi\/admin/)
  assert.match(found[0], /5\.66\.0/)
  assert.match(found[0], /expected 5\.65\.0/)
  t.done()
})

test('finds a wrong copy nested deep inside another package', () => {
  const t = tree((add) => {
    add('node_modules/@strapi/strapi', '5.65.0', strapiDeps)
    add('node_modules/some-plugin/node_modules/@strapi/core', '5.64.0')
  })
  const found = findVersionMismatches(t.dir)
  assert.equal(found.length, 1)
  assert.match(found[0], /some-plugin/)
  t.done()
})

test('ignores @strapi packages that are versioned on their own (design-system, icons)', () => {
  const t = tree((add) => {
    add('node_modules/@strapi/strapi', '5.65.0', strapiDeps)
    add('node_modules/@strapi/design-system', '2.5.0')
    add('node_modules/@strapi/icons', '2.5.0')
  })
  assert.deepEqual(findVersionMismatches(t.dir), [])
  t.done()
})

test('fails loudly when @strapi/strapi is not installed, instead of passing by accident', () => {
  const t = tree((add) => add('node_modules/left-pad', '1.0.0'))
  assert.throws(() => findVersionMismatches(t.dir), /@strapi\/strapi/)
  t.done()
})

test('the Docker build runs the check after installing and before building', () => {
  const docker = read('../Dockerfile')
  const install = docker.indexOf('npm install')
  const check = docker.indexOf('check-strapi-versions')
  const build = docker.indexOf('npm run build')
  assert.ok(install !== -1 && check !== -1 && build !== -1)
  assert.ok(install < check && check < build, 'order must be install, check, build')
})
