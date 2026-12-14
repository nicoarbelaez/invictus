Footer redesign, flat social icons and a dark theme for the storefront (apps/ecommerce).
Branch: develop (no new branches). Delivery: ask-on-risk. Runners: vitest (unit), Playwright + axe (e2e, after `pnpm build`).

## Specs

- S1 Footer built like the references: "Quiero que busques en las referencias cómo se construye realmente un footer bien armado, bien montado."
- S2 Social icons: "quiero que los iconos de las redes sociales sean planos no sean de colores, Reemplazar los iconos de las redes sociales para que sean el icono en plano, que sean de un color."
- S3 Layout: "redistribúyelo porque es que las La columna de la tienda es muy larga y se ve muy feo."
- S4 Dark theme: "crees un sistema de thema oscuro pero para esto quiero que analices muy bien el branding, los contrastes para poder hacer que la página sea oscura. Estaba pensando que el fondo sea negro con el resalte, para que se vean un poco más premium la página."
- S5 Switch: "el switch debe que estar en el footer. Bonito, como estilo switch."
- S6 Query param: "que el tema se pueda cambiar por un query param de forma temporal. Pongo la URL y luego el query param y automáticamente me carga la página con ese color. Claro o oscuro. Pero si no tiene el query param, es el atributo que ya está por defecto en el switch."
  - Decision (L2): with no param and no stored choice the theme is light. The switch does not change the query string.
- S7 Tests: "darle los tests a todas las páginas sobre la colometría y el contraste y la UX."

## Tasks

- [x] T1 S4 S6 Theme tokens, head script (`?theme=` > stored choice > light), dark logos, theme-color. Route: inline.
- [x] T2 S1 S2 S3 S5 Footer layout, flat social icons, theme switch. Route: inline.
- [x] T3 S7 e2e (the resolver is covered end to end, no separate unit): axe color contrast on every page in both themes, param and switch behaviour. Route: inline.
- [x] T4 Docs: design/DESIGN.md theme and footer sections. Route: inline.

## Log

- L1 (2026-12-13) User request: "Ahora quiero ajustar el footer, Quiero que busques en las referencias cómo se construye realmente un footer bien armado, bien montado. Y además quiero que los iconos de las redes sociales sean planos no sean de colores, Reemplazar los iconos de las redes sociales para que sean el icono en plano, que sean de un color. Además, redistribúyelo porque es que las La columna de la tienda es muy larga y se ve muy feo. También quiero que crees un sistema de thema oscuro pero para esto quiero que analices muy bien el branding, los contrastes para poder hacer que la página sea oscura. Estaba pensando que el fondo sea negro con el resalte, para que se vean un poco más premium la página. Y el switch debe que estar en el footer. Bonito, como estilo switch. Y que el tema se pueda cambiar por un query param de forma temporal. Pongo la URL y luego el query param y automáticamente me carga la página con ese color. Claro o oscuro. Pero si no tiene el query param, es el atributo que ya está por defecto en el switch. Y luego darle los tests a todas las páginas sobre la colometría y el contraste y la UX."
- L2 (2026-12-13) User chose "Claro siempre (Recomendado)" for the default theme and added: "el switch del thema no cambia el qs".
- L3 Evidence: references (design/references/SYNTHESIS.md, plateriaramirez, harrywinston, vipjoyeria18k) separate the footer by a background change, logo on top, 3-4 short columns, social row, hours + WhatsApp. Brand manual: Oro #C29B40, Negro cálido #14110F, Hueso #F5F3EF; dark backgrounds use the `-color-oscuro` logos (never recolour the wolf). The earlier "official coloured icons" adoption is superseded by S2.
- L4 Evidence (2026-12-13): unit 267 passed; typecheck, lint OK (correction: `check` runs no `astro check`; @astrojs/check is not installed); build 43 pages; Playwright (msedge) 128 passed, 25 skipped by design across mobile-360, mobile-390, desktop. axe RED check: dark muted-foreground set to #4a4239 made "/about in dark" fail with color-contrast 1.9:1; restored. Found and fixed: hero CTA lost its ivory fill (cva `className` concatenates without tailwind-merge; now `cn(...)`), WhatsApp link overflowed at 360 px (columns stack on mobile).
- L6 (2026-12-13) User: "Aplica la 1 y luego hace la prueba de contraste y de UX" (WhatsApp bubble in theme CTA colours + hide on footer, hide with open sheet, delayed entrance). e2e/whatsapp-bubble.spec.ts RED 5/6 on the green bubble, GREEN after; full e2e 144 passed twice.
- L5 Not committed: AGENTS.md says no commits unless asked. Pending: real-device check (iPhone), CMS banners pointing to fixed colours (none found).
- L7 (2026-12-13) User asked for /git-ship-es. Review found 4 blockers, fixed with RED then GREEN tests: bubble `delay-1000` also delayed hide/show; bubble hid on any sliver of footer (now watches the footer WhatsApp link); dark carousel arrows washed out; sell-your-gold band turned light in dark. Nits fixed: bfcache theme sync, switch off-state contrast, like-button hover, DESIGN.md wording. Full e2e 154 passed, 23 skipped.
