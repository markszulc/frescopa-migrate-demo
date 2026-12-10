<!-- stardust provenance: skill=stardust:dynamics · phase=triage · 2026-12-09T23:32:16Z · curated from stardust/dynamics/dynamic-features.generated-plan.md (6 archetypes, 9 findings) -->
# Dynamic features — Fréscopa Atelier (markszulc.github.io/frescopa-atelier)

## Listings contract
none — the Journal (blog.html) and the Machines range render fixed, authored card sets; no listing block reads an index. No search box on any page.

## Features
| # | id | feature | class | reach | disposition | target | reproducibility | status | pattern | decision / owner | evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | cr-main-empty-at-load-filled-after-client-rendered-page | Design-system pages render client-side (React 18 UMD from unpkg + `_ds_bundle.js`); main is empty at load, settles to full content | CR | 5/6 (all but home) | static-snapshot | content | self | pending | client-rendered-page | none — the settled DOM was captured live for every page (text at load 0 → settled 1757–4093 chars); it ships as authored content, no React runtime. Unfreeze: none needed (content is static in the bundle) | `_dynamics.json` mainEmptyAtLoad; current/pages/*.html settled DOM |
| 2 | f-form-fr-ftr-signup-no-action-js-wired-1-fields | Footer newsletter signup (`fr-ftr__signup`, 1 email field, no action, JS-wired) | F | 5/6 + home variant | rebuild-native | block (footer) | self | pending | forms | interim: local capture with an explicit "no backend connected" state; production endpoint = owner decision (D-1) | forms[].action null |
| 3 | f-form-signup-origin-frescopa-atelier-1-fields | Home footer signup (`signup`, email, action `#` GET, inline handler) | F | 1/6 | rebuild-native | block (footer) | needs-backend | pending | forms | merged with row 2 — same footer form, home's older header/footer implementation; same interim + D-1 | forms[].action "#" |
| 4 | f-form-less-control-group-in-section-8-controls-submit-reque | Café tour request (8 controls, submit "Request this tour→"), no form element | F | 1/6 (cafe) | client-only | widget | self | pending | client-compute | UI rebuilt; submission has no source backend (local only) — endpoint = owner decision (D-1) | controlGroups[0] |
| 5 | x-commerce-signals | Header cart icon + displayed prices (cart: true; prices 0–9 per page) | X | 6/6 | static-snapshot | content (header + price text) | needs-backend | pending | decided-out candidate | prices ship as authored text, cart icon ships as the source's static control (no cart backend exists on the source either). Commerce on the new host = owner decision (D-2); reason "undecided — revisit at rollout" | commerce{cart,prices} rows 5–9 merged |
| 6 | client-widgets (from captured markup; detector saw 0 triggers) | Flavour-DNA radar (home `shared/flavor-dna.js`, landing), morning calendar (home), chip filters (blog, machines, cafe), hero (`shared/hero.js`), video poster (landing "Two minutes in a real kitchen") | V/client | 4/6 | client-only | widget / block JS | self | pending | client-compute | behaviour implemented only where motion-observe sees it fire in Phase 4 (interaction parity); otherwise the settled state ships static | scripts[] app.js, flavor-dna.js, hero.js |
| 7 | martech | Analytics / tags / consent | T | 0/6 | embed-passthrough | runtime (`scripts/martech.js`) | self | pending | martech | owner asked to keep tags & consent: none found (only Google Fonts + unpkg hosts). Contract scaffolded, every part disabled | stardust/martech/vendors.json |

## Decision batch
One message to the owner:
- **D-1 Form submissions:** the newsletter signup and the café tour request have no backend on the source. They ship with a "no backend connected" interim state; tell us the production endpoint (or a form service) to wire.
- **D-2 Commerce:** the header cart and prices are display-only on the source. Should the new site connect a cart/commerce backend? Until then they ship as static display.
- **D-3 Martech:** no analytics, tag manager or consent platform was found on the source; `stardust/martech-handoff.md` explains how to enable tags later (all parts are off).

## Register (decided-out)
| feature | reason | production statement |
|---|---|---|
| — | none: hands-off never writes decided-out without an owner statement | — |
