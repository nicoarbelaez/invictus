# Incidente: el panel del CMS en producción se rompe por versiones mezcladas de Strapi

| Campo         | Valor      |
| ------------- | ---------- |
| **ID**        | `2026-12-09-cms-admin-versiones-mezcladas` |
| **Estado**    | `fixed` |
| **Área**      | `cms` |
| **Severidad** | `high` |
| **Abierto**   | 2026-12-09 |
| **Cerrado**   | 2026-12-09 |

## Problema

Tras el deploy del 2026-12-09 el panel de admin de producción falla en varias pantallas: al crear un token ("Cannot read properties of undefined (reading 'invalidatesTags')") y en la Media Library ("`useRBAC` must be used within `Auth`"). La API y el sitio siguen funcionando.

Causa: el Dockerfile del CMS instala con `npm install` y sin lockfile. `@strapi/admin` y `@strapi/data-transfer` aparecen solo como peers con rango abierto (`^5.0.0`) de otros paquetes de Strapi, así que npm instaló la última versión (5.66.0) junto a la 5.65.0 que fija `package.json`. El contenedor quedó con tres copias de `@strapi/admin` (una 5.66.0 y dos 5.65.0) y también `utils`, `types`, `logger`, `database` y `permissions` duplicados. Dos copias del admin rompen los contextos de React del panel.

Se reprodujo con `npm` 10.9.9 (`node:22-alpine`, el del Dockerfile): 3 copias de `@strapi/admin` con el `package.json` anterior.

## Propuesta

1. Fijar en `apps/cms/package.json` los peers abiertos: `@strapi/admin` y `@strapi/data-transfer` en `5.65.0`.
2. Un verificador (`apps/cms/scripts/check-strapi-versions.cjs`) que el Dockerfile ejecuta justo después de `npm install` y que hace fallar el build si hay paquetes de la familia Strapi con versiones distintas.
3. Tests (`apps/cms/src/strapi-versions.test.ts`) que exigen los pins y prueban el verificador con árboles de ejemplo.

## Cómo se arregló

- Cambios (PR #7): `apps/cms/package.json`, `pnpm-lock.yaml`, `apps/cms/Dockerfile`, `apps/cms/scripts/check-strapi-versions.cjs`, `apps/cms/src/strapi-versions.test.ts` y el workflow de CI, que ahora ejecuta los tests del CMS.
- Antes del deploy: una instalación real con `npm install` en `node:22-alpine` termina bien, el verificador pasa y queda una sola copia de `@strapi/admin` (5.65.0). Sobre el árbol roto de producción el verificador falla y lista los paquetes en 5.66.0.
- Después del deploy (2026-12-09, 15:39 UTC): dentro del contenedor, `node scripts/check-strapi-versions.cjs node_modules` sale con código 0; `@strapi/admin` y `@strapi/data-transfer` están en 5.65.0 y hay una sola copia de `@strapi/admin`. El CMS está healthy y `/admin` responde 200.
- Prueba A/B en un navegador real (Chromium) con copias desechables de la imagen, cada una con su propia base de datos vacía, claves aleatorias, credenciales de Cloudinary falsas y un usuario de administrador de prueba (nada de producción):
  - Imagen anterior, reconstruida desde el commit `77d0356`: Media Library falla con "`useRBAC` must be used within `Auth`" y las pantallas de tokens (lista y creación) con "Cannot read properties of undefined (reading 'merge')", la misma familia que `invalidatesTags`. Se reproduce el error reportado.
  - Imagen actual: login, inicio, Media Library, lista de tokens de API y de administrador, y la creación de un token de API y de uno de administrador funcionan (7 de 7).
- Lo que no cubre: la base de datos ni la sesión reales de producción. No se inició sesión en el panel de producción. Si Media Library o la creación de tokens siguen fallando allí con sesión iniciada, reabrir este incidente.
- Cómo repetir la prueba: levantar la imagen con un Postgres vacío (`DATABASE_CLIENT=postgres`, `IS_PROXIED=false`, `PUBLIC_URL=http://localhost:<puerto>`, claves nuevas), crear un usuario con `strapi admin:create-user` y recorrer esas pantallas con Playwright. Para el control, reconstruir la imagen del commit `77d0356`.

## Nota relacionada

Un redeploy del storefront no regenera el sitio si Docker reutiliza la capa en caché del build: la data del CMS no cuenta como entrada de la caché. Para reflejar contenido nuevo hay que redesplegar sin caché (opción `cleanCache` de la aplicación en Dokploy).
