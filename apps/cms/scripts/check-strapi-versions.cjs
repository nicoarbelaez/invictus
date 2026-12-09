/**
 * Fails when the installed node_modules tree has two different versions of the Strapi packages that
 * are released in lockstep (admin, core, content-manager, upload...). The family is read from
 * @strapi/strapi's own exact-pinned dependencies, so it keeps itself up to date; packages versioned on
 * their own (design-system, icons) are ignored.
 *
 * Meant for an npm layout (the Docker build). Usage: node check-strapi-versions.cjs [node_modules]
 */
const fs = require('node:fs')
const path = require('node:path')

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))

/** Every `@strapi/<name>` package.json found anywhere under a node_modules dir (nested copies too). */
function collectStrapiCopies(nodeModulesDir, found = []) {
  if (!fs.existsSync(nodeModulesDir)) return found
  for (const entry of fs.readdirSync(nodeModulesDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const dir = path.join(nodeModulesDir, entry.name)
    // Scoped packages live one level down: node_modules/@scope/name
    const packageDirs = entry.name.startsWith('@')
      ? fs.readdirSync(dir, { withFileTypes: true }).map((e) => path.join(dir, e.name))
      : [dir]
    for (const packageDir of packageDirs) {
      const manifest = path.join(packageDir, 'package.json')
      if (entry.name === '@strapi' && fs.existsSync(manifest)) {
        found.push({ name: `@strapi/${path.basename(packageDir)}`, dir: packageDir, version: readJson(manifest).version })
      }
      // Always look for nested copies. Real directories only: a symlink (pnpm layout) could loop.
      if (!fs.lstatSync(packageDir).isSymbolicLink()) collectStrapiCopies(path.join(packageDir, 'node_modules'), found)
    }
  }
  return found
}

function findVersionMismatches(nodeModulesDir) {
  const strapiManifest = path.join(nodeModulesDir, '@strapi', 'strapi', 'package.json')
  if (!fs.existsSync(strapiManifest)) {
    throw new Error(`@strapi/strapi is not installed under ${nodeModulesDir}: nothing to compare against`)
  }
  const strapi = readJson(strapiManifest)
  const family = new Set(
    Object.entries(strapi.dependencies ?? {})
      .filter(([name, range]) => name.startsWith('@strapi/') && range === strapi.version)
      .map(([name]) => name)
  )
  family.add('@strapi/strapi')

  return collectStrapiCopies(nodeModulesDir)
    .filter((copy) => family.has(copy.name) && copy.version !== strapi.version)
    .map((copy) => `${copy.name}@${copy.version} at ${path.relative(nodeModulesDir, copy.dir)} (expected ${strapi.version})`)
}

module.exports = { findVersionMismatches }

if (require.main === module) {
  const dir = path.resolve(process.argv[2] ?? 'node_modules')
  const mismatches = findVersionMismatches(dir)
  if (mismatches.length > 0) {
    console.error('Strapi packages with mixed versions (the admin panel breaks):')
    for (const line of mismatches) console.error(`  - ${line}`)
    console.error('Pin the missing @strapi/* package in apps/cms/package.json to the same exact version.')
    process.exit(1)
  }
  console.log(`Strapi versions are consistent under ${dir}`)
}
