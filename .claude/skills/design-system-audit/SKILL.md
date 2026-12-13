---
name: design-system-audit
description: Auditoría periódica del sistema de diseño del storefront Invictus (apps/ecommerce) contra design/DESIGN.md. Usar para "auditoría de diseño", "revisar el sistema de diseño", "design system audit", "design drift", después de terminar una feature de UI o cada 5 PRs al storefront. Solo lectura: produce un informe y un plan; no corrige código.
---

# Design system audit

Detecta desvíos entre el código y `design/DESIGN.md`, y patrones nuevos que conviene estandarizar. Compara con la auditoría anterior para no perder el rumbo.

## 1. Entradas (leer antes de buscar)
- `design/DESIGN.md` (§3 tokens, §5 componentes, §7 hacer/no hacer, §10 sistema, Log)
- La última `design/audits/*-design-system.md` (la más reciente por nombre)
- `AGENTS.md` (kebab-case, rendimiento), `branding/README.md` (colores de marca)
- `apps/ecommerce/src/styles/global.css`, `apps/ecommerce/components.json`
- `git log --oneline -20 -- apps/ecommerce/src`: features nuevas desde la última auditoría (leerlas con más atención)
- Decisiones del usuario que la auditoría no puede revertir: `design/DESIGN.md` Log y `odd/tasks/*.md` (sección Log)

## 2. Checklist con comandos (desde la raíz; S=apps/ecommerce/src)
Excluir tests: `-g '!*.test.*'`. Anotar el conteo de cada check en el informe.

| # | Check | Comando | Esperado |
|---|---|---|---|
| C1 | Hex literales | `rg -n '#[0-9a-fA-F]{3,8}\b' $S -g '*.{tsx,astro}' -g '!*.test.*'` | Solo `whatsapp-bubble.astro` y `base-head.astro` |
| C2 | Paletas heredadas | `rg -n '\b(base\|orange)-\d{2,3}\b' $S` | 0 |
| C3 | Tamaños arbitrarios | `rg -o --no-filename 'text-\[\d+px\]' $S -g '!*.test.*' \| sort \| uniq -c` | Títulos ≥ 22 px: 0 (usar `type-*`) |
| C4 | Texto < 12 px | `rg -n 'text-\[(\d\|1[01])px\]' $S` | 0 |
| C5 | Cormorant chica | `rg -n 'font-heading' $S \| rg '\btext-(xs\|sm\|base\|lg\|xl)\b\|text-\[(1\d\|2[01])px\]'` | 0 |
| C6 | Foco débil o distinto | `rg -n 'focus-visible:ring-3\|ring-ring/50' $S` y `rg -c 'focus-ring' $S` | 0 en el primero |
| C7 | Radio en imágenes | `rg -n '<img[^>]*rounded-(sm\|md\|lg\|xl)\|ProductThumbnail[^>]*rounded-(sm\|md\|lg)' $S` | 0 (excepción: chip `media`) |
| C8 | Mayúsculas forzadas | `rg -n '\buppercase\b\|tracking-\[' $S` | 0 |
| C9 | Enlaces de texto sueltos | `rg -o --no-filename 'underline-offset-[^ "]+\|decoration-gold(/\d+)?' $S \| sort \| uniq -c` | Solo vía `Button variant="link\|subtle"` |
| C10 | Clases repetidas | `rg -n 'const \w*[cC]lass\s*=' $S` + `rg -o --no-filename 'className="[^"]{60,}"' $S \| sort \| uniq -c \| sort -rn \| awk '$1>1'` | Ninguna cadena ≥ 2 veces; chips solo vía `Chip` |
| C11 | Nombres de archivo | `rg --files $S \| rg '/[A-Z][A-Za-z0-9]*\.(tsx?\|astro)$\|/use[A-Z]\w*\.ts$'` | 0 (kebab-case) |
| C12 | Dorado en texto chico | `rg -n 'text-gold' $S` | Solo íconos o texto ≥ 24 px |
| C13 | Islas | `rg -n 'client:load' $S` | Solo carrito/checkout |
| C14 | Primitivas nuevas | `git diff --stat <commit de la auditoría anterior> -- $S/components/ui` | Cada cambio reflejado en §5/§10 |
| C15 | Desborde horizontal | `PW_CHANNEL=msedge pnpm --filter ecommerce test:e2e` (tras `pnpm --filter ecommerce build`) | Todo verde |

Cada coincidencia se abre y se confirma: un match no es un hallazgo.

## 3. Revisión visual (solo si ya hay un servidor)
- `curl -s -o /dev/null -w '%{http_code}' http://localhost:4321`. Si no da 200, auditar solo el código y decirlo en "Alcance". No iniciar ni detener servidores.
- Capturas con `@playwright/test` del proyecto (script en el scratchpad; `chromium.launch({ channel: 'msedge' })` si falta Chromium).
- Viewports 1440x900 y 390x844. Páginas: `/`, `/catalogo`, una `/category/*`, una `/products/*`, `/cart`, `/search?q=anillo`, `/search?q=zzzz`, panel de búsqueda vacío y con texto, más las vistas de la feature nueva.
- Aplicar `audit-ai-design-slop` (prueba de remoción) y `ui-taste`. Un estilo que aparece una sola vez es sospechoso.

## 4. Severidad
- **alta**: accesibilidad (contraste < 3:1 en foco/íconos, < 4,5:1 en texto, foco invisible), regla de §2 rota o patrón copiado en ≥ 3 lugares.
- **media**: token o variante ignorados, desvío de §5, regla de AGENTS.md, diseño único sin motivo.
- **baja**: documento atrasado, pulido visual, código muerto.

## 5. Informe
Ruta: `design/audits/YYYY-MM-DD-design-system.md`. Español neutro.

```
# Auditoría del sistema de diseño — YYYY-MM-DD
Alcance: qué se leyó, qué se capturó, qué no.
## Veredicto (un párrafo: causa raíz y primer paso)
## Comparación con <auditoría anterior>
| ID | Estado: resuelto / sigue abierto / empeoró | Evidencia |
Nuevos: lista de IDs.
## 1. Inventario (tokens vs §3, primitivas, conteos C1–C15)
## 2. Desvíos
| # | Archivo:línea | Problema | Regla (DESIGN.md §) | Sev. | Arreglo |
## 3. Patrones nuevos a estandarizar
## 4. Plan por olas (unidades con archivos disjuntos + criterio de aceptación con comando)
## 5. Decisiones abiertas (máx. 3, con recomendación)
```

IDs estables (`D#`): un desvío ya listado conserva su ID. Agrupar por causa raíz. Máximo ~20 desvíos. Nunca proponer revertir una decisión explícita del usuario: listarla como "rechazado" con la referencia.

## 6. Cierre
- Agregar al `## Log` de `design/DESIGN.md`: "Auditoría del sistema: N desvíos (a/m/b), resueltos X, nuevos Y. Ver design/audits/…".
- No corregir código desde esta skill: entregar el plan; los arreglos van en otra tarea.
- Las decisiones de gusto aprobadas o rechazadas se guardan en la memoria del design-director.
