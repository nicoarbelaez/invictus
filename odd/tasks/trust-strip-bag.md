# Trust strip under the hero, "Mi bolsa" naming, design-system audit
Branch: develop. Delivery: ask-on-risk. Runners: vitest (unit), Playwright `PW_CHANNEL=msedge` (e2e, after `pnpm build`).

## Specs
- S1. Redesign the "Oro 18K certificado" section "para que se ponga abajo del hero y se mejor". User items: "Certificado, Garantia de por vida, ...". Source copy: "Vendemos solo joyería en oro 18K. Cada pieza indica su peso, su ley y su precio antes de que decidas." / "75 % oro puro" / "Certificado por pieza" / "Garantía de 12 meses" (now de por vida, per user). Assumption: lifetime warranty keeps the same coverage text (manufacturing defects in clasps, solders and settings).
- S2. "rediseñes el sheet del card y el /cart si es necesario, para que no diga carrito diga bolsa (Mi bolsa) pero los path y slug si cart".
- S4. "ese bento como resolvemos las imagenes ... la relacion de aspecto? Y me gustaria cambiar los testimonios para que tengan este diseño [Platería Ramírez] (No sean de google)".
- S5. "Ajusta los pendientes de: foco en desktop, bloque principal, las dos respuestas repsondelas segun las mejores practicas y reocmendaiocnes y sugerencias de foros de internet".
- S3. Run `/design-system-audit` after S1-S2.

## Tasks
- T1 (S1) inline: trust strip right after the hero, old section removed; e2e. Status: done (RED 8/8 then GREEN; redesigned to the 750 hallmark after L2). Uncommitted.
- T2 (S2) inline: every visible "carrito" becomes "bolsa"/"Mi bolsa"; sheet redesign; /cart keeps the path; e2e. Status: done (e2e/trust-and-bag.spec.ts). Uncommitted.
- T3 (S3) inline: audit report in design/audits, DESIGN.md log. Status: done (design/audits/2026-12-14-design-system.md).

- T4 (S4) inline: testimonials redesign + bento photo ratio. Status: done (e2e/testimonials.spec.ts, category ratio test). Uncommitted.

- T5 (S5) inline: PR #14 follow-ups (testimonials focus, lead fallback, type-label variants + tailwind-merge, bag trigger as form submit button). Status: done, uncommitted.

## Log
- L1 (2026-12-13, user): "Hace un rediseño de esto [Oro 18K certificado ...] para que se ponga abajo del hero y se mejor. Certificado, Garantia de por vida, ... Y ademas quiero que rediseñes el sheet del card y el /cart si es necesario, para que no diga carrito diga bolsa (Mi bolsa) pero los path y slug si cart /design-system-audit"
- L2 (2026-12-13, user): "Esa nueva seccion de bajo del hero se ve muy ia slop, por esa razon debes /refactor el diseño buscan en internet alternativas para mejorar diseño orginales leyendo la referencia de las otras paginas premiun". Rewrote S1 as the 750 hallmark strip (no icon grid); sheet assurance became one plain line.
- L3: checks: unit 267, lint/typecheck OK, e2e 207 passed / 30 skipped (both themes, axe). Two e2e clicks needed toPass (nav idle hydration, audit D20).
- L4 (2026-12-14, user): "Que es ese 750, es un numero placeholde porque nose datos reales, lo unico que se y que siempre dice el cliente es que la garantia es para toda la vida (Por material, daño roturas desgaste no. Pero no debeeria decirse eso, eso va en los terminos)". S1 rewritten: no 750, no coverage text. Checks: unit 267, e2e 222 passed / 30 skipped.
