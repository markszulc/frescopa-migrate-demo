## extract

- `extract --prep --dynamics` over the 9 planned URLs: 7/9 captured live (Playwright, medium wait 2500 ms, HTTP 200). Provenance 7/7 live.
- The two `{{ featured.href }}` / `{{ post.href }}` URLs are unrendered template placeholders that 404 on the source — not pages; recorded as crawl failures, never in state.json.
- `index.html` duplicates the home page (`duplicateOf: frescopa-atelier`); typed as a `landing` sibling.
- Page types: landing (home, index), program (landing.html), listing (blog), catalog (machines), category (beverages), unique (cafe).
- Census at 1440 + 360 → `_computed-styles.json`; brand surface → `_brand-extraction.json` (oklch palette, Schibsted Grotesk 800 headings + Hanken Grotesk body, woff2 captured under `assets/fonts/`, source CSS under `assets/css/`, logo SVGs).
- cap-probe: content max-width 1120px, shell fluid; one 960px single-section cap on landing.html — register candidate (intent or mistake).
- 10 module candidates in `stardust/migration.json`; design seeded to `stardust/current/design/` (design-validate exit 0); `brand-review.html` rendered (7 tensions, mechanical baseline).

## dynamics — detect, classify, triage (2026-12-09)
- detect on 6 archetypes (home, landing, blog, machines, beverages, cafe): 9 findings — CR 1 (5 design-system pages render client-side via React UMD; settled DOM captured), F 3 (footer newsletter ×2 variants, café tour request), X 5 (cart icon + prices, merged into one row).
- triage: 7 curated rows, every row dispositioned; 0 decided-out (hands-off). Owner batch D-1 forms endpoint, D-2 commerce, D-3 martech enable.
- martech (owner asked to keep tags/consent): spec-martech found no CMP, tag manager or analytics (hosts: Google Fonts, unpkg only). martech-contract.json + martech-handoff.md written, scaffold wrote scripts/martech.js with every part disabled (hooks in scripts.js, consented.js, consent-check.js).

## preserve-direction

- Promoted stardust/current/design/ → design/ verbatim (root DESIGN.md / PRODUCT.md symlinks; design/ listed in .hlxignore); design-validate exit 0.
- Inconsistency register: empty — pure replica. The cap-probe's single 960px section on landing.html is kept as captured (no delta).
- No --target-breakpoints: source breakpoints kept; gate widths 1440, 360.
- Fonts: Schibsted Grotesk + Hanken Grotesk (open Google Fonts), self-hosted as captured; no licensing entry.
- Dynamic surface curated (stardust/dynamic-features.md): React-hydrated pages ship as static snapshots; footer newsletter + café tour request rebuilt natively with an unconnected-backend state (owner decision D-1); cart/prices static (D-2); client widgets implemented only if motion-observe sees them fire.
- Martech: source carries no CMP/TMS/analytics; contract + handoff + scripts/martech.js written with every part disabled.

## recreate: home

- Archetype `frescopa-atelier` (landing) recreated as stardust/prototypes/frescopa-atelier-proposed.html + canon.css (shared: tokens, @font-face → self-hosted Schibsted/Hanken woff2, base, eyebrow/btn/link/chips, overlay header, product card, dark CTA band, footer, reveal) + frescopa-atelier.css (hero, intro, flavour DNA, mood calendar, feed, sustain, voices, café band) + canon.js (reveal, header morph, nav drawer, art-directed hero, parallax, calendar, DNA radar, signup no-backend).
- Gate (prototype stage, --main main): 1440 pixel 0.01 % Δh 0; 360 pixel 0.02 % Δh 0; content-diff 0/0; visual 0; Clipped 0; units 11/11; cap-probe PASS @2560; chrome crops 100 %/99.99 %. 3 counted rounds per width; accept-residual recorded for chrome-parity's mid-transition header alpha/colour sampling only.
- Traps: live autocycles (calendar, radar) every 3 s — implement the same autocycle so the frozen reference and build agree; live images carry a parallax transform that replaces scale(1.06); footer year sits in a <span data-year>.
- Motion: 18 parity / 0 missing / 0 extra (motion-compare).

## recreate: journal

- Archetype `listing` = frescopa-atelier-blog-html (blog.html). Prototype stardust/prototypes/frescopa-atelier-blog-html-proposed.html + frescopa-atelier-blog-html.css on canon.css/canon.js.
- Gate (prototype stage, --main ".sc-host"): 1440 pixel 0.00% Δh 0 · 360 pixel 0.01% Δh 0; content-diff 0/0; Clipped 0; units 15/15 (journal-post, journal-chip, ds-footer-col); header contract PASS; header crop 100%, footer 99.98% / 99.96%; cap-probe PASS at 2560. Rounds 3/3 per width (iter1 content reds, iter2 header contract not recorded, iter3 PASS).
- Source has no <main>: the content root is the React host `.sc-host`; the prototype adopts that class with sections directly under it. Inner-page source strings sit in inline spans; the prototype mirrors them (unit geometry measures text boxes).
- Canon (now frozen for the next archetypes): solid header variant (`header--solid`, data-header="solid"), DS footer variant (`footer--ds`), page-intro, badge, chipbar/chip + chip filter JS, post-grid/post, img-slot (shadow-rendered image placeholder, `placeholder` attribute), nested-link helper (`span[data-href]` → <a> inside a link card), view-transition rules. Home re-checked after the edits: 0.01% / 0.02%, Δh 0.
- Header contract recorded at stardust/chrome/header-contract.json (from blog.html; drawer at 390, no desktop panels).
- Motion: chip click → active pill + category filter (implemented); header static on inner pages; no hovers fired.

## recreate: machines

- Archetype `catalog` — frescopa-atelier-machines-html (machines.html). Values lifted from the source page's own inline styles (captured rendered DOM) and the DS bundle's fr-btn / fr-link rules; content verbatim.
- source-spec compare exit 0 at 1440 and 360 after one fix: live `image-slot` is `aspect-ratio: 3 / 2` with `height: 100%` (solo machine cards were −41 px).
- Gate: 1440 pixel 0.01 %, 360 pixel 0.03 %; Δh 0; content 0 red / 0 lost; Clipped 0; units 13/13; header crop 100 %, footer 99.98 % at both widths; cap-probe PASS at 2560. 2 rounds (first PASS + confirmation).
- Motion: chip filter (one family band shown, bands re-striped) and DS-page link hover colour (`a:hover` → terracotta-deep) implemented; 7 parity, 0 missing.
- canon.css/canon.js untouched (frozen); two back-port requests in stardust/replica/canon-requests.md, both handled page-locally.

## recreate: beverages

- Archetype `category` = beverages.html → stardust/prototypes/frescopa-atelier-beverages-html-proposed.html (+ frescopa-atelier-beverages-html.css; canon.css/canon.js imported unchanged).
- Authored from source-spec (1440, 360) and the source's inline section styles; source-spec compare 0 px offset at both widths before the first round.
- Gate (--main ".sc-host"): 1440 pixel 0.02 %, Δh 0; 360 pixel 0.04 %, Δh 0; content-diff 0/0, Clipped 0, units 9/9, chrome crops 100 % / 99.96 %, cap-probe PASS at 2560. Two counted rounds (first + confirmation).
- Motion: 7 parity / 0 missing / 0 extra. Two page-local fixes off motion-compare: `html { scroll-behavior: auto }` (canon's smooth scrolling is home-only) and button text colour on hover (source global `a:hover`). Back-port requests in stardust/replica/canon-requests.md.

## recreate: atelier story

- Archetype `program` = landing.html (slug frescopa-atelier-landing-html). Design-system page shell (`--main ".sc-host"`), fr-hdr overlay header, React-hydrated content re-authored from the rendered capture; content verbatim.
- source-spec compare: 0 px offset at 1440 and 360 (only the autocycling flavour-DNA profile differs between captures — held by the gate timer).
- Gate: iter1 --full PASS, iter2 --full confirmation PASS. 1440: pixel 0.01 %, Δh 0, content 0/0, Clipped 0, units 24/24, header crop 100 %, footer 100 %. 360: pixel 0.02 %, Δh 0, content 0/0, Clipped 0, units 24/24, header 100 %, footer 99.96 %. cap-probe PASS at 2560.
- Motion: 15 parity; DNA click + 3 s autocycle, header scroll morph (no hide), nav drawer, button/link hovers implemented; film play button dead on live. No residuals.
- Canon untouched (frozen); overlay-header and DS-hover needs logged in stardust/replica/canon-requests.md. Approved hands-off.

## recreate: café

- Archetype `unique` — frescopa-atelier-cafe-html (cafe.html). Prototype stardust/prototypes/frescopa-atelier-cafe-html-proposed.html + frescopa-atelier-cafe-html.css/.js on frozen canon.css/canon.js (no canon edits, no new canon requests).
- Source sections are React-rendered with inline styles; every value lifted from them; café list (26), events and tour options taken verbatim from the captured DOM / page component data.
- Header: fr-hdr overlay over the photo hero — header--solid markup, data-header=solid, page JS toggles is-scrolled at scrollY>12 (source SiteHeader threshold, never hides).
- source-spec compare 0/0 at 1440 and 360 before the first round. Gate: 1440 pixel 0.01%, 360 0.02%, Δh 0, content-diff 0 red/0 lost (iter3), Clipped 0, units 25/25, header/footer crops 100%/100% and 100%/99.98%, header contract 0 errors vs cafe's own live header, cap-probe PASS at 2560.
- Rounds: 3 run per width (iter1 first, iter2 template fix, iter3 confirmation) — 1 of 3 counted. Residuals: none.
- Motion: 16 parity, 0 missing, 0 extra. Finder (region pills + search) and the tour request (validation + confirmation, posts nothing — D-1) follow the source component logic; conditional states are <template>s stamped on demand.

## recreate — six archetypes recreated and gated (2026-12-10)

Home, Journal, Machines, Beverages, Atelier story and Café: each a clean re-authored prototype (shared canon.css/canon.js + per-page CSS/JS), all passing 1440 and 360 (pixel ≤ 0.04 %, Δh 0, content-diff 0/0, Clipped 0, units within 4 px, cap-probe PASS). Canon back-port requests queued in stardust/replica/canon-requests.md (3:2 img-slot, inner-page a:hover, home-only smooth scroll, overlay-header mode, flavour-DNA into canon) for the EDS foundation.

## source-fidelity-gate — prototype tables 6/6 PASS at both widths (2026-12-10)

gate-all --stage prototype: 1440 → 6 PASS / 0 FAIL (max 0.02 %, Δh 0); 360 → 6 PASS / 0 FAIL (max 0.04 %, Δh 0). Content, clip and unit criteria all met. Tables in stardust/replica/gates/prototypes-1440 and prototypes-360.

## plan — migrate plan: six archetypes, one duplicate shell (2026-12-10)
- Path A: the six gated archetypes render from their prototypes; no Path A′ siblings in scope.
- `index.html` is a duplicate of the home page (`duplicateOf`); on EDS `/index` ≡ `/`, so it is delivered as a redirect to `/`, not as a second document.
- Publish decision for this run: publish (recorded in eds-conversion-log.md at deploy).

## render — six archetypes rendered to the migrated tree (2026-12-10)
- `migrate.mjs render` over the six approved archetypes: rendered 6, refused 0. Five prototypes have no `<main>` (the source has none); their render inputs `stardust/prototypes/<slug>-migrate.html` wrap the sections in `<main style="display:contents">`, the gated prototypes untouched (decision `main-wrapper` on each sidecar).
- The index.html duplicate shell was left out of the render state (same output path as home; delivered as a redirect to `/`).
- Broken internal links: `atelier.html`, `coffee.html`, `article.html` are outside this run's page plan → repointed to the source site at E2; `index.html` → `/`.

## assets — sitewide assets bundled, portability audits clean (2026-12-10)
- logo.svg and favicon.svg copied; robots.txt and sitemap.xml (6 pages) written; no source-tree escapes, no absolute internal refs.

## state-and-report — six archetypes advanced to migrated (2026-12-10)
- 6 migrated (Path A), 0 failed, 0 missing assets. The index.html duplicate stays `extracted` (redirect to `/` at D-site). Out-of-plan link targets atelier.html, coffee.html, article.html go to E2.

## A-inventory — six pages in coverage, DA coordinates set (2026-12-10)
- 6 rows, 6 templates (one archetype each); DA aemcoder/bc0af512 ref main; live host main--bc0af512--aemcoder.aem.live. Out-of-roster 3 named in direction.md.

## B-block — 8 distinct blocks, each converted once (2026-12-10)
- photo-hero, closing-cta-band, flavour-dna, card-grid (home); page-intro, media-split (beverages); chip-filter (blog); product-family (machines); cafe and landing reuse. Chrome (header/footer) is the foundation's.

## B2-dynamic — dynamic inventory re-verified, no new rows (2026-12-10)
- Fresh detect on the six archetypes: 9 findings, the same set the curated `dynamic-features.md` (7 rows, all dispositioned) was drawn from; plan against the target host: host-bound 0, owner batch 2 (D-1..D-3 already recorded). Martech: no vendors on the source; contract all-off, scripts/martech.js scaffolded.

## C-deliver unit foundation + archetype home — foundation live and frozen, home gated (2026-12-10)
- Foundation (35 files: styles, tokens, Hanken/Schibsted fonts, favicon, header/footer blocks, nav/footer docs noindex, runtime contract; header style via `Header Style` metadata). crop-compare header/footer 0 %; chrome parity residual = colour/background transition noise only. Frozen 22 files.
- Home archetype live on preview: blocks photo-hero, closing-cta-band, flavour-dna (+calendar variant), card-grid, plus stock columns variants (intro/split/quotes). Published gate 1440 0.07 % Δh 0, 360 0.07 % Δh 0.
- Notes: two script-only radar profiles authored as hidden rows; radar readout h4→h3; one 1440 round past the cap documented in eds-conversion-log.md (rounds.mjs had no gate-all ledger entry). Nav targets for the other five pages 404 until their units deliver.

## C-deliver unit archetype beverages — live, 0.04 % / 0.13 % (2026-12-10)
- page-intro (variant narrow) and media-split converted; closing-cta-band reused with appended `corner-glow` variant (home re-gated 0.07 %/0.07 %). One foundation request: scroll-behavior auto on inner pages (scoped override in page-intro.css until C-final).

## C-deliver unit archetype landing (atelier story) — live, 0.02 % / 0.11 % (2026-12-10)
- New blocks tile-grid (steps/reviews/bundles), film-band, chip-band; reused photo-hero, flavour-dna, closing-cta-band with appended variants (home + beverages re-gated, unchanged). New blocks lack coverage rows until the block plan is re-run after the blog unit. One foundation request (scroll-behavior).

## C-deliver unit archetype blog (journal) — live, 0.29 % / 0.13 % (2026-12-10)
- chip-filter converted (category list; machines reuses via `Cat` section metadata); card-grid reused with `feature`/`posts` variants (home re-gated 0.07 %/0.07 %); page-intro base look. Residual: block-roundtrip reads only the first card-grid; the published gate finds every link.
- Session ended here at the runner's stop: next are the cluster units for landing and blog (0 siblings), the block plan re-run for the landing unit's new blocks, then archetype cafe || machines.

## C-deliver units cluster landing + cluster blog — 0 siblings each (2026-12-10)
- Both templates are their archetype alone in scope; foundation-freeze check clean (22 files).

## C-deliver unit archetype cafe — live, 0.11 % / 0.23 % (2026-12-10)
- Reused photo-hero, card-grid, media-split, closing-cta-band + tour form as a code widget (no backend, owner decision D-1). Other four pages re-gated at their recorded numbers. 1440 took one round past the cap (recorded `extend` decision). One foundation request.

## C-deliver unit cluster cafe — 0 siblings (2026-12-10)
- Template is its archetype alone in scope.

## C-deliver unit archetype machines — live, 0.03 % / 0.08 % (2026-12-10)
- product-family new; page-intro `crumbs` and chip-filter `sticky` variants appended (beverages, blog re-gated unchanged). 1440 one extend round (stale cached CSS). No foundation request.

## C-deliver unit cluster machines — 0 siblings (2026-12-10)
- Template is its archetype alone in scope.

## C-deliver gate-all (published origin) — 5/6 at 1440 and 360; machines waits on edge cache (2026-12-10)
- Live host main--bc0af512--aemcoder.aem.live, all pages recaptured: 1440 and 360 PASS on home, beverages, landing, blog, cafe at their preview numbers. Machines fails only on units/Δh −9 because the live edge (Cloudflare HIT, max-age 7200) still serves the 02:58 page-intro.css and product-family.css; admin cache + code purges returned 200 but the edge kept the old files. Origin is fresh (a query-busted fetch matches the repo). The edge copies expire about 04:59Z; then `gate-all.mjs --only frescopa-atelier-machines-html --eds-host main--bc0af512--aemcoder.aem.live` at both widths, then the full tables with --skip-existing.
- Wide report (2560) on the five: all PASS ≤ 0.08 %.

## C-deliver unit gate-all-1440 — 6/6 PASS on the live host (2026-12-10)
- Edge copies refreshed 04:59Z; machines re-gated 0.03 % Δh 0; table 6/6, max 0.29 % (blog).

## C-deliver unit gate-all-360 — 6/6 PASS on the live host (2026-12-10)
- Machines eds side re-shot after the edge refresh (0.08 % Δh 0, was a stale −9 capture); table 6/6, max 0.23 % (cafe).

## C-deliver unit gate-all-wide — 6/6 PASS at 2560 on the live host (2026-12-10)
- Wide report over all six pages, machines included: 0.01–0.08 %, Δh 0. Next: C-final.

## C-final — C-deliver closed (2026-12-10)
- foundation-freeze check clean; the scroll-behavior request (3 lines, one finding) applied in place as the scoped block overrides, decision in foundation-requests.md; manifest re-frozen (22 files).
- update-coverage --gate 1440 and 360: 6/6 rows matched, 0 flips. Next: D-site (sitemap, redirects sheet, / 200, noindex chrome, assemble --verify-origin).

## D-site (2026-12-10)
- Redirects sheet published (8 rows: `/`, bare project path, index.html, 5 `.html` URLs). Served sitemap 6 = assembled 6; nav/footer noindex; robots.txt 200. Next: D2-dynamic (parity rows, martech check).

## D2-dynamic (2026-12-10)
- stardust/dynamics/parity.json: CR pages, footer signup (interim, owner D-1), café tour widget, radar/calendar/chips, commerce snapshot; dynamics-check on aem.live all PASS incl. martech gate (no tag host requested; contract parts disabled). Next: E-full-site.

## E-full-site (2026-12-10)
- verify.mjs --base aem.live: 5 verified, cafe flagged only for `/widgets/cafe-tour.html` — the widget block's authored code-fragment link (serves 200 from the code bus), outside verify's page-path set; recorded verified by hand with that evidence. 6/6 verified. No restoreAtDelivery entries; no-page-errors 6/6.

## E2-link-audit (2026-12-10)
- localize-links --check PASS; atelier/coffee/article stay source links (outside the fixed scope, 200 there; direction.md decision). Every href on 6 pages + nav + footer GETs 200. Next: F-optimize.

## F-optimize + G-aem (2026-12-10)
- optimize --all on aem.live: health 100, open P1/P2/P3 0, 6 source-parity P2 (no JSON-LD on the source) informational; gate PASS. autofix dry-run: 0 candidates. Next: H-report, I-dashboard, then replica handoff end after done-check.

## H-report + I-dashboard (2026-12-10)
- report.md (owner actions: signup endpoint, martech parts, out-of-scope links), learnings.md (3), site-index. done-check gaps closed: header parity re-run on aem.live (chrome-explore blog 1440,390 → chrome-compare replica/published 0 errors); da-library published 13 blocks (38 variants) + 6 templates + config library tab. done-check.mjs ✓ complete.

## Handoff end — run complete (2026-12-10)
- Runner done-check {"complete":true,"gaps":[]}. Six pages live on main--bc0af512--aemcoder.aem.live; index.html duplicate redirected; two template-placeholder URLs not pages. Owner actions in stardust/rollout/report.md.
