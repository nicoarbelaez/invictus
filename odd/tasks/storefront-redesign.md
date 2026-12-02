# Storefront redesign — Invictus

Objective: apply design/DESIGN.md ("joyero de confianza") to every storefront page with mock data. Branch `feat/design-system`. Delivery: ask-on-risk. Runner: vitest (`pnpm test`), lint (`pnpm lint`), visual check with playwright-cli at 1440x900 and 390x844 against `pnpm exec astro dev` with `CMS_MOCK=true`.

## Specs

- S1 — Design system based on shadcn, modifiable, with our own look: "Quiero que tengas en cuenta en poder crear un sistema de componentes tipo /shadcn o /reui que se puedan modificar para evitar reinventar la rueda y reinventar funcionalidades. Que permitan ser escalables sin tener el estilo propio de ellos, básico, sino adaptarlos de nosotros. Para aprenderlo a modificar. Crear un diseño único."
- S2 — Mock data while the Strapi schema is undefined: "Aún en Invictus hace falta definir los esquemas, lo que van a tener cada producto, los atributos de funcionamiento. Entonces todo lo puedes moquear de momento."
- S3 — Dev must start: the user's `pnpm dev` failed with `"strapi" no se reconoce como un comando interno o externo` (cms node_modules missing).
- S4 — Redesign the real pages, no showcase page: "no uses /design-system, remplaza la actual no hay problema con todas sus paginas, de detalle dialogs, etc"
- S5 — Serif headings approved: "Si usa serif".

## Tasks

| ID | Specs | Route | Status | Commit |
|---|---|---|---|---|
| T1 | S1, S5 | inline | done: tokens, Newsreader, Button pill | (base commit) |
| T2 | S2, S3 | inline | done: `CMS_MOCK` + MockProductRepository; `pnpm install`; all pages 200 in mock mode | (base commit) |
| T3 | S4 | delegated (parallel) | pending: shell — nav, footer, announcement bar, base layout, 404 | |
| T4 | S4 | delegated (parallel) | pending: home sections + "Compramos tu oro" page | |
| T5 | S4 | delegated (parallel) | pending: product card, category, product page, quick view dialog, wishlist | |
| T6 | S4 | delegated (parallel) | pending: cart sheet, cart toast, cart/checkout page | |
| T7 | S4 | inline | pending: seam check (lint, tests, screenshots of every page, both widths) | |

Route evidence T3–T6: Writer trigger (a), four independent units with disjoint edit surfaces, each several files; parent context near the long-session backstop.

## Log

- L1 (2026-12-02, user): "Pasa esto [pnpm dev → "strapi" no se reconoce …] y ademas no uses /design-system, remplaza la actual no hay problema con todas sus paginas, de detalle dialogs, etc"
- L2: cms had no node_modules on the fresh clone → `pnpm install` at the root. Strapi still needs its own `.env` and Postgres to run; the storefront no longer needs it with `CMS_MOCK=true` (`pnpm --filter ecommerce dev`).
- L3: Engram mirror pending: this session runs from another workspace.
