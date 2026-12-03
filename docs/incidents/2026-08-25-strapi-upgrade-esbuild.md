# Incidente: `@strapi/upgrade` falla por esbuild

| Campo         | Valor                               |
| ------------- | ----------------------------------- |
| **ID**        | `2026-08-25-strapi-upgrade-esbuild` |
| **Estado**    | `fixed`                             |
| **Área**      | `cms`                               |
| **Severidad** | `medium`                            |
| **Abierto**   | 2026-08-25                          |
| **Cerrado**   | 2026-12-03                          |

## Problema

`npx @strapi/upgrade latest` (y `--dry`) falla con `Cannot find module 'esbuild'` desde el cache de npx / `esbuild-register`. En el monorepo, `pnpm-workspace.yaml` tiene `allowBuilds.esbuild: false`, lo que complica builds nativos de esbuild.

Workaround usado: pin manual de `@strapi/*` a `5.52.1` + `pnpm install`.

## Propuesta

1. Evaluar `allowBuilds.esbuild: true` (o permitir solo para el paquete que lo necesite).
2. Alternativa: instalar `esbuild` como devDependency en `apps/cms` y correr upgrade desde ahí.
3. Documentar en scripts CMS: si upgrade CLI falla → pin + install (ya en `AGENTS.md`).
4. No depender solo de npx global sin deps resueltas.

## Cómo se arregló

Observado el 2026-12-03 al subir de `5.52.1` a `5.65.0`:

- `npx @strapi/upgrade@5.65.0 to 5.65.0 --dry` seguía fallando con `Error: Cannot find module 'esbuild'`, también con `npx -p esbuild -p @strapi/upgrade@5.65.0`.
- Funciona instalando la herramienta junto a `esbuild` en un directorio temporal fuera del repo y ejecutándola desde `apps/cms`:

```bash
dir=$(mktemp -d)
npm i --prefix "$dir" @strapi/upgrade@5.65.0 esbuild
cd apps/cms
node "$dir/node_modules/@strapi/upgrade/bin/upgrade.js" to 5.65.0
```

La herramienta actualizó `apps/cms/package.json` e instaló con pnpm; no hizo falta pin manual. Pide confirmación si el árbol git no está limpio (aquí por `.atl/` sin seguimiento; se usó `-y`).

El workaround queda documentado; los scripts `upgrade` / `upgrade:dry` de `apps/cms` siguen usando `npx` y no se cambiaron.
