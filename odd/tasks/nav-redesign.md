# Nav and sidebar redesign

Objective: reorganize the header nav (desktop) and the mobile sidebar around Joyas / Servicios / Sobre nosotros, with English routes.
Branch: develop (uncommitted; PR #11 is open on develop → main). Delivery: user ships with /git-ship-es. Test runner: vitest + Playwright (local).

## Specs

- S1 Sidebar structure: "Sidebar: Joyas: - Las cateogrias / Servicios: - De momento solo compramos tu oro, pero se pueden hacer mas cosas / Y libre Sobre Nosotros".
- S2 Sidebar behavior (rewritten 2026-12-13, L8): Joyas opens by default; opening another closes it; "el collapsible de joyas auque siempre este abierto, si de deberia poder cerrar de forma normal".
- S7 Sidebar: "el logo tuviera el lobo, con el invusto joyas"; "el favorito del sidebar muevelo como itemarriba de nostros con el badge con la cantidad y actulizando su estilo".
- S8 "mira donde mas se puede cortar para mejorar el renidimiento".
- S3 Desktop nav (rewritten 2026-12-13, L7): "Joyas con menú" as a compact card under its trigger, not full width: (panel with the categories and "Ver todo"; Servicios panel with "Compramos tu oro"; "Sobre nosotros" link). "Ahora dale otra vuelta porque quiero que sea rapido pero no sature y quede espacio".
- S4 Sobre nosotros: "Crear página base" (short text about Invictus + WhatsApp button, hard-coded, CMS later).
- S5 Routes: "Las rutas deberian ser en ingles revisalas".
- S6 Constraints: "realizar todo el tema personalizado y sin mal usar pues de SHAdcn o de /reui", "no tienes que reinventar la rueda ... mejorar a través de diseño, no duplicación de código", "tiene que ir súper rápido".

## Tasks

- [x] T1 (S5) English routes /catalog, /sell-your-gold, /about; redirects from the Spanish ones — inline
- [x] T2 (S4) /about page — inline
- [x] T3 (S1, S2, S6) Mobile sidebar with shadcn Accordion (single, controlled, falls back to Joyas) — inline
- [x] T4 (S3, S6) Desktop nav with shadcn NavigationMenu: Joyas panel (text columns + one preview image), Servicios panel, Sobre nosotros — inline
- [x] T5 Tests (unit + e2e overflow), DESIGN.md — inline

- [x] T6 (S2, S7) Sidebar: wolf imagotipo, normal collapse, Favoritos row with count — inline
- [x] T7 (S8) Performance: framer-motion out, vaul lazy — inline

## Log

- L1 (2026-12-13) "Ahora quiero mejorar el Nav Y el Sidebar, porque tiene todo desordenado para eso quiero que con las referencias se peuda mejorar y tener una mejor idea de como gestionarlo, la idea mia es la siguiente: Sidebar: Joyas: - Las cateogrias Servicios: - De momento solo compramos tu oro, pero se pueden hacer mas cosas Y libre Sobre Nosotros Las joyas siempre estaran abiertas pero si se despleiga otro se cierra joyas, y sin o hay nada queda joyas abiertas. Necesitaria un rediseño tambien para el nav Para eso necesito que leas las referencias, busques en internet cómo hacerlo de forma profesional y elegante. Y recuerda realizar todo el tema personalizado y sin mal usar pues de SHAdcn o de /reui queda mejor. Recuerda que no tienes que reinventar la rueda, tienes que usar lo que ya existe y mejorar a través de diseño, no duplicación de código. Además que tiene que ir súper rápido."
- L2 (2026-12-13) Answers: desktop "Joyas con menú ... Ahora dale otra vuelta porque quiero que sea rapido pero no sature y quede espacio"; about "Crear página base ... Las rutas deberian ser en ingles revisalas".
- L3 Research: Baymard — product categories must be top-level in mobile nav (33% of sites fail) → Joyas open by default keeps them first-level. Luxury jewelry sites use a mega panel with supporting imagery (Hyvä jewellery theme, Muffin Group). References: Harry Winston slide-over with large items and chevrons; Embrell text nav + icons. Decision: one preview image (swaps on hover) instead of 9 photo tiles, to keep the panel airy.
- L4 Out of scope: query params (`precio`, `orden`, `color`) and category slugs stay Spanish (data, not routes); listed as pending.
- L5 Evidence (2026-12-13): unit 258/258 (mobile-menu-drawer.test.tsx RED without the Joyas fallback, GREEN with it); e2e 38 passed, 10 skipped (desktop-only tests skip in mobile projects), nav tests 25/25 with --repeat-each=5; typecheck, lint, astro build OK; redirects are meta-refresh pages, noindex, not in sitemap. Nav chunk 142 → 163 KB raw (53 KB gzip): Radix NavigationMenu + Accordion; hydrates on idle, HTML is server-rendered.
- L6 Gotchas: Slot (asChild) concatenates classes without tailwind-merge, so link classes go on NavigationMenuLink; Radix wraps the list in a position:relative div (`[&>div]:static!` on the root) so panels span the header; shadcn zoom-in-95 disabled on the full-width panel.
- L7 (2026-12-13) User: "Cuando hago hover sobre el joyas u otro en el card o lo que se abre ocupa toda la pantalla, no me gusta para dektop". Reopened T4: panels are now compact cards anchored under each trigger (shadcn default viewport=false positioning, ivory background, 160 px photo); the full-width hacks (`static`, `[&>div]:static!`, zoom override) are removed. e2e asserts the card starts under its trigger, is < 720 px wide and fits the viewport (15/15 with --repeat-each=3).
- L8 (2026-12-13) User: "En el sidebar me gustaria que el logo tuviera el lobo, con el invusto joyas, el collapsible de joyas auque siempre este abierto, si de deberia poder cerrar de forma normal, el favorito del sidebar muevelo como itemarriba de nostros con el badge con la cantidad y actulizando su estilo y mira donde mas se puede cortar para mejorar el renidimiento y la pr 11 ya esta mergeada". Done: drawer variant of NavBrand uses the horizontal imagotipo SVG (27 KB, loads only when the sheet opens); accordion onValueChange is plain setSection; Favoritos row above Sobre nosotros, bottom bar keeps Carrito only.
- L9 Performance evidence (static JS per page, gzip, scratchpad jsweight.py): HEAD 217 KB → 171 KB on home, catalog, product and cart (−21%). framer-motion removed (header hide is a CSS transition + rAF passive scroll listener; nav chunk 163 → 31 KB raw); vaul moved to a lazy recommended-drawer chunk (only /cart opens it). New e2e: header hides/returns on scroll, cart drawer still opens. Unit 260/260, e2e 40 passed.
- L10 Next performance candidates (not done): lazy-load CartSheet/MobileMenuDrawer content until first open; island props still make /catalog HTML ~195 KB raw.
- L11 (2026-12-13) User: "AUque el logo del sidebar me gusta, siento que la proporcion del lobo y del texto podria ser igual? el mismo que tiene en el nav o el manual de marco no lo permite, porque lo veo un poco pequeño". Brand guide (branding/README.md): use the logo as is (no redrawing or stretching), imagotipo horizontal minimum 140 px wide — the 118 px sidebar logo broke that rule. Wolf/text ratio is fixed by the drawing; resized to 188x80 so the wordmark (61% of width) matches the 115 px mobile bar logo. Test pins min width, wordmark size and aspect ratio.
- L12 (2026-12-13) User: "Me gusta pero podria barse algunos punto o aun asi no lo permite quiero que vos mismo promes las 3 versiones y cual es mas coherete y vos mismo escoge una y deja una. Y el nav de dektop sin mover el tamaño quiero que el logo este en la mitad". Compared 140 / 164 / 188 px in the sidebar: kept 164x69 (wordmark ~100 px, just under the 115 px bar logo; 140 read small, 188 dominated). Desktop bar: menu left, logo centred (142 px unchanged), actions right; e2e pins the centring. Unit 9/9 nav, e2e 41 passed, check OK.
- L13 (2026-12-13) User: "Hace que el search del nav en dekstop se pueda abrir con ctrl + k dejalo documentado pero no le pongas el kdb y cuando termienes hace un /git-ship-es". Ctrl/Cmd+K on the desktop NavSearch only (two instances are mounted), opens (does not toggle), no visible kbd hint. Documented in DESIGN.md.

- L14 (2026-12-13) Ship checks: unit 264 (ecommerce) + 17 (cms), check OK, build 43 pages, e2e 42 passed. Review fixes: nginx 301s for the old routes keeping the query string (verified in an nginx container), `event.key?.`, drawer chunk fallback, audit skill route. Pending: `apps/cms/scripts/seed.js` banner still links `/catalogo` (works through the 301; editing it would redeploy the CMS).
