# EDS conversion log

## Publish decision (2026-12-09)

Decision made by the run owner before the run: **publish**. Every delivered page, the redirects sheet and the chrome documents (nav, footer and any locale variants) go live on the aem.live origin (deploy-batch.mjs without --no-publish, or POST https://admin.hlx.page/live/…).

## C0 foundation (2026-12-10)

Files: `styles/styles.css` (canon base, section scaffold, section styles `tinted` / `compact`, button system on `<strong>`/`<em>` links, reveal, EW edit-mode snippets), `styles/tokens.css` (generated: `design-tokens.mjs from-css` over the lifted `:root`, stylelint-normalised, then `css`; `lint:tokens` + `lint:breakpoints` wired into `npm run lint`), `styles/fonts.css` + `fonts/` (8 captured Hanken Grotesk / Schibsted Grotesk OFL woff2; Roboto removed), metric-matched `*-fallback` faces (`local('Arial')`, `local('Liberation Sans')`), `favicon.svg` (+ `head.html` link; `favicon.ico` removed), `head.html` (tokens.css + favicon), `icons/` (logos, search/account/cart, instagram/pinterest/youtube — currentColor, inlined by the chrome blocks), `blocks/header`, `blocks/footer`, `scripts/scripts.js` (default-content scroll reveal hook only; martech untouched), `scripts/consent-check.js` (comment re-wrapped for max-len only), `.eslintignore` (`stardust/` tooling excluded — prototypes/scripts are not runtime), `.hlxignore` (`content/`), `stardust/runtime-contract.json`.

Decisions:
- Header is `position: fixed` on every template (all prototypes), so `--nav-height: 0` — no reservation.
- Header variant per page = page metadata `Header Style`: `overlay` (default, home) | `solid` (beverages/blog/machines) | `scroll` (café) | `ds` (landing). Footer variant = `Footer Style: ds` (inner pages). Recorded in `stardust/runtime-contract.json`.
- `/nav`: brand link (`:frescopa-logo-light: :frescopa-logo:` + name), primary list, utility list; `/footer`: brand + signup (`<code>` placeholder, `<strong>` submit), 3 link columns, social list + legal line. Both carry `Robots | noindex`; PUT → preview → live.
- Signup submit held on the page (owner decision D-1, no backend).
- Arrows (`→`) are authored text (verbatim capture); blocks split the trailing arrow into `span.arrow` (text node split, never rewritten) to keep the source's gap/hover.

## frescopa-atelier (home archetype, template `landing`)

Delivered `/frescopa-atelier/` (DA `/frescopa-atelier/index`), published. Media: `media/frescopa/` (6 jpg).

| Section | Encoding | Decode tier |
|---|---|---|
| hero | `photo-hero` | template-slotted (art-direction constants for the default look, parallax 12, scroll cue) |
| intro | `columns intro` + section `compact`, `Id intro` | stock columns, variant CSS |
| learn | `flavour-dna` + `tinted`, `Id learn` | container: copy row, axes list, one row per profile (values cell `@ew-exempt`) |
| mood | `flavour-dna calendar`, `Id mood` | container: copy row, month/year, weekday list, one row per day (state cell `@ew-exempt`) |
| feed | default-content head + `card-grid` + `tinted`, `Id feed` | reconstructive (one row per card; head reabsorbed, EW8) |
| sustain | `columns split` | stock columns, variant CSS |
| voices | default content (eyebrow, lead blockquote) + `columns quotes` + `tinted` | stock columns, variant CSS |
| cafe | `photo-hero band`, `Id cafe` | template-slotted |
| cta | `closing-cta-band` | template-slotted |

- Two-column title/text sections (intro, sustain, voices grid) use the stock `columns` block with variant classes: default content cannot express a two-column composition; the cells stay default content (not in the plan's convert list — no coverage row).
- `flavour-dna` covers both interactive panels (radar + calendar variant): same copy-beside-panel pattern. Profile titles/notes of the non-default profiles were JS data in the source (canon.js DNA object); they are authored rows now (hidden until selected).
- Readout headings `h4` → `h3` (outline canonicalisation, no copy change).
- davids-model-lint 🟡 D1 on photo-hero / closing-cta-band: bespoke compositions per the plan (photo + scrim + art direction; dark glow band). 🟡 D3 on flavour-dna: container shape (copy row + config rows + child rows).
- Gates (preview origin): 1440 0.07 % Δh 0, 360 0.07 % Δh 0, clipped 0, MISSING+HIDDEN 0, units 0; crop header/footer 0 % / 0 % (1440), 0 % / 0.01 % (360). chrome-parity: 6 / 1 residual deltas = header colour/background-alpha transition samples (ΔL < 0.0002, α < 0.001), no geometry.
- Rounds at 1440: 3 fix rounds (content arrows, card-grid head class + footer container, unit geometry) + 1 extend for the card action role host (evidence `stardust/replica/gates/all-1440/frescopa-atelier/units-round3.json`), then confirmations.
- Unit families `feed-card`, `learn-point`, `voice-item`, `footer-col`, `ds-footer-col`, `lp-dna-btn` now point their `build` selector at the EDS DOM (`stardust/replica/units.json`).

## frescopa-atelier-beverages-html (category archetype, template `category`)

Delivered `/frescopa-atelier/beverages` (DA `/frescopa-atelier/beverages`), published. Metadata `Template category`, `Header Style solid`, `Footer Style ds`. Media: the 3 already-uploaded `media/frescopa/` jpgs (ledger hosted).

| Section | Encoding | Decode tier |
|---|---|---|
| page-intro | `page-intro narrow` | template-slotted (eyebrow / title / lede by role) |
| coffee | `media-split` | template-slotted (picture cell → media; body: eyebrow, title, text, picks label + chips list, foot = CTA + meta) |
| tea | `media-split` + section `tinted` | same; picture authored in the second cell → media on the right (cell order = visual order, no variant) |
| juice | `media-split` | same |
| cta | `closing-cta-band corner-glow` | template-slotted; new eyebrow slot (text paragraphs before a heading promise) |

- `page-intro` / `media-split` are generic (blog, machines, café reuse them); the beverages-only look is the `page-intro narrow` variant (18ch title, 56ch lede). Chips are an authored `<ul>`; the label is the paragraph right before it.
- Reused `closing-cta-band`: base rules untouched; JS gains the eyebrow slot (only when the promise is a heading — home's promise is a `<p>`, unaffected); `corner-glow` variant appended (smaller band, glow top-right, cream primary, no reveal — the source band has none). Home re-gated: 1440 0.07 %, 360 0.07 %, Δh 0.
- No scroll reveal on the new blocks (the source page has none). Motion: button hover lift/shadow/bg deepen + text → terracotta-deep and `line-height: 1`, scoped in media-split / corner-glow; footer link hover is the frozen footer's.
- Foundation request queued: `scroll-behavior: auto` on design-system pages; scoped override `html:has(main .page-intro)` in page-intro.css.
- davids-model-lint 🟡 D1 on page-intro (fixed band composition: paper-2 ground under the fixed header, slot spacing the section scaffold cannot express) and closing-cta-band (bespoke band, as home).
- Eyebrows that are inline spans in the source (page-intro, cta) get `line-height = body strut` so the line box matches.
- Links: `coffee.html` kept absolute to the source (out of plan); café → `/frescopa-atelier/cafe` (in plan, authored root-relative ahead of its wave).
- Unit families `bev-chip`, `bev-row-media` now build on the EDS DOM (`stardust/replica/units.json`).
- Gates (preview origin, first round): 1440 0.04 % Δh 0, 360 0.13 % Δh 0, clipped 0, MISSING+HIDDEN 0, units 0; crop header/footer 0 % / 0 % (1440), 0 % / 0.10 % (360). No fix rounds (the one re-run fixed unit selectors only).

## frescopa-atelier-landing-html (program archetype, template `program`)

Delivered `/frescopa-atelier/landing` (DA `/frescopa-atelier/landing`), published. Metadata `Title`, `Template program`, `Header Style ds`, `Footer Style ds`. Media: `hero-machine.jpg`, `espresso-pour.jpg` (already in `media/frescopa/`, ledger hosted).

| Section | Encoding | Decode tier |
|---|---|---|
| hero | `photo-hero story` | template-slotted; new foot slot (text after the actions: score line → rating + decorative stars, other → note) |
| learn | `tile-grid`, `Id learn` | reconstructive (head row + one row per tile) |
| how | `tile-grid steps` + `tinted`, `Id how` | reconstructive; number before the heading → circle; trailing text row → note |
| DNA split | `flavour-dna paired` | container (as home): copy row, axes list, one row per profile (values `@ew-exempt`) |
| film | `film-band` (new) | template-slotted (eyebrow, title, poster, m:ss time badge, note; decorative play mark) |
| quote | `photo-hero quote` | template-slotted; no heading → first line = pull quote, rest = attribution |
| reviews | `tile-grid reviews`, `Id reviews` | reconstructive; head row second cell = score aside; decorative star rows |
| details | `chip-band` (new) | template-slotted (eyebrow, title, chips list) |
| bundles | `tile-grid bundles` + `tinted`, `Id bundles` | reconstructive; badge before the heading → featured tile; price lines (was price authored strikethrough → `<del>`) |
| close | `closing-cta-band story` | template-slotted (as home) |

- New blocks (generic): `tile-grid` (cards / steps / reviews / bundles — the four bordered-tile grids share one decoder), `film-band`, `chip-band`. Section heads are reabsorbed into the block's first row rather than authored as default content: the frozen scripts.js reveals default content and the source page has no reveal; it also keeps head→grid spacing in block CSS.
- Reused blocks, base rules untouched: `photo-hero` gains `story` / `quote` (JS: a `still` branch — no reveal, parallax, art direction or scroll cue; the foot slot and the quote pull slot only fire on content home never authors), `flavour-dna` gains `paired` (two columns at every width as the source; JS: the copy link's trailing arrow split into `span.arrow` for the nudge — home's flavour-dna has no link), `closing-cta-band` gains `story`. Home and beverages re-gated after the change: home 1440 0.07 % / 360 0.07 %, beverages 1440 0.04 % / 360 0.13 %, Δh 0, units 0.
- Stars (hero rating, review tiles, score) are decorative `aria-hidden` SVGs inserted by the blocks — no authored text.
- Design-system button look scoped in each block (line-height 1, ghost in inherited colour, a:hover → terracotta-deep, ghost hover border 55 %).
- Links: `atelier.html` kept absolute to the source (out of plan); `machines.html` → `/frescopa-atelier/machines` (in plan, root-relative ahead of its wave).
- Foundation request queued: `scroll-behavior: auto` (program); scoped override `html:has(main .tile-grid)`.
- davids-model-lint 🟡 D1 on photo-hero / film-band / chip-band / closing-cta-band (fixed band compositions), 🟡 D3 on flavour-dna / tile-grid (head row with an aside cell, tiles single-cell).
- Coverage: page row `deployed`. The three new blocks have no `coverage/blocks.json` row (the plan listed none for this page) — `update-coverage.mjs --block` refuses unknown ids; left for the main agent / an inventory re-run.
- Unit families `lp-learn-card`, `lp-how-step`, `lp-review`, `lp-bundle`, `lp-chip` now build on the EDS DOM (`stardust/replica/units.json`).
- Gates (preview origin): round 1 pixel 0.02 % Δh 0 but units off 9 (box measured on the inner `<p>` vs the source's flex-filled element) → fix round 1 (quote/text fill the tile, single price as a block, step number box on the `<p>`) → 1440 0.02 % Δh 0, 360 0.11 % Δh 0, clipped 0, MISSING+HIDDEN 0, units 0; crop header/footer 0 % / 0.01 % (1440), 0 % / 0.04 % (360).

## frescopa-atelier-blog-html (listing archetype, template `listing`)

Delivered `/frescopa-atelier/blog` (DA `/frescopa-atelier/blog`), published. Metadata `Template listing`, `Header Style solid`, `Footer Style ds`. Media: the 5 already-uploaded `media/frescopa/` jpgs (ledger hosted).

| Section | Encoding | Decode tier |
|---|---|---|
| page-intro | `page-intro` (reused, base look — 54ch lede) | template-slotted |
| journal-feature | `card-grid feature` (one row) | reconstructive (editorial branch) |
| journal-list | `chip-filter` + `card-grid posts` (one row per post) | template-slotted (chips) / reconstructive (posts) |

- `chip-filter` (new, generic for machines): an authored `<ul>`, one `<li>` per category; the first shows all. Chips are the authored `<li>` (role=button, tabindex, aria-pressed — EW7, no `<button>` hosts text), label moved into `span.chip-filter-label` (the source's button > span). A click filters the `[data-cat]` items AFTER the bar in `<main>` by case-insensitive label match — card-grid cards publish their category; machines' bands can carry section-metadata `Cat | <label>`. Motion: 0.25 s `all` transition, pressed = burgundy/cream (verified on preview: each chip shows only its posts, the feature card above stays).
- Reused `card-grid`: base rules untouched; JS gains an editorial branch for the appended `feature` / `posts` variants (category in the body = last text before the title, an earlier one = photo badge; lines after the note = meta; a link line = nested card link; the whole card is an `<a>` to its first authored link, a link in the title unwrapped — EW6; no reveal, no hover lift), a re-entrancy guard, and `data-cat` on every card (home cards too — inert there). The empty-image placeholder of the two image-less posts is drawn as the source's img-slot (tint, svg icon, aria-hidden caption clone, dashed ring). Category / excerpt / meta are inline runs in block wrappers (the source's spans), so the unit geometry and the greedy line breaks match. Home re-gated: 1440 0.07 %, 360 0.07 %, Δh 0.
- Post cards link to `#` as the source does (authored as a link in each title); `Read the story→` → `article.html` stays absolute to the source (out of plan).
- davids-model-lint 🟡 D1 on page-intro (as beverages) and chip-filter (a one-row list is the authoring model of an interactive filter bar: the chips are controls, not prose).
- block-roundtrip --ew: page-intro, card-grid (first instance, `--map card-grid=.journal-feature`), chip-filter (`--map chip-filter=.chipbar`) and the whole page exit 0, run with `--styles` = tokens + inlined fonts + styles (stock styles.css alone has no tokens, so every look compares as black/Times). Residual: the posts instance (probe copy) reports 6 MISSING CTA — the proto's card-link label is its non-block spans ("Brewing May 2026 · 4 min"); the delivered cards are links with the same href and the published content probe finds every link (MISSING 0).
- Unit families `journal-post`, `journal-chip` now build on the EDS DOM (`stardust/replica/units.json`).
- Gates (preview origin): 1440 0.29 % Δh 0, 360 0.13 % Δh 0, clipped 0, MISSING+HIDDEN 0, units 0; crop header/footer 0 % / 0.02 % (1440), 0 % / 0.01 % (360). Rounds at 1440: content (card links) + units (inline runs, placeholder svg/ring, chip label) — 3 fix rounds, then pass; 360 passed first time.
- No foundation request (the `scroll-behavior` override already ships in page-intro.css).

## frescopa-atelier-cafe-html (unique archetype, template `unique`)

Delivered `/frescopa-atelier/cafe` (DA `/frescopa-atelier/cafe`), published. Metadata `Title`, `Template unique`, `Header Style scroll` (transparent over the hero, solid past 12 px, never tucked), `Footer Style ds`. Media: `cafe-interior.jpg`, `espresso-pour.jpg`, `hero-machine.jpg`, `tea-moment.jpg` (already in `media/frescopa/`, ledger hosted). No new block — the plan's four blocks reused with appended variants, plus the boilerplate `widget` block for the tour form.

| Section | Encoding | Decode tier |
|---|---|---|
| hero | `photo-hero cafe` | template-slotted (as landing's still branch) |
| why come in | default content head + `card-grid reasons` | reconstructive; head reabsorbed (EW8); icon = authored `:cafe-*:` token before the title |
| experience | default content head + `media-split rooms`, `tinted`, `Id experience` | template-slotted per row (text cell, picture cell); head reabsorbed; link-only line → text-link CTA |
| what's on | default content head (eyebrow, h2, note) + `card-grid events`, `Id whatson` | reconstructive; day before the title, blurb, time; last line = price |
| find us | default content head + `card-grid stats` + `media-split flagship` + `card-grid finder`, `tinted`, `Id locations` | stats reconstructive (digit-led line = figure); flagship template-slotted (cell without heading/picture = placeholder: caption + badge; text after the tags list = meta row); finder: controls row (search label, region list, map caption) + one row per café (26) |
| tour | default content intro (eyebrow, h2, lede, list) + `widget` → `/widgets/cafe-tour.html`, `Id tour` | widget: the request card is code (D-1: no backend, validated in the page, posts nothing); the intro is MOVED into the widget's grid, list items get a decorative arrow |
| close | `closing-cta-band corner-glow invite` | template-slotted (as beverages) |

- Reused blocks, base rules untouched: `photo-hero` gains `cafe` (JS: joins the `still` set — no reveal, parallax or art direction; CSS: centred cover photo, side scrim, bottom copy, cream + ghost CTAs); `card-grid` gains `reasons` / `events` / `stats` / `finder` (JS: a separate café branch before the home/blog paths; `buildHead` fallback off for stats; re-entrancy guard covers `.card-grid-finder`); `media-split` gains `rooms` / `flagship` (JS: head reabsorb, link slot, placeholder + badge, meta row — branches only fire on those classes); `closing-cta-band` gains `invite` (CSS only — ghost CTA in the source's inherited ink, which the source renders dark on charcoal; measured). Re-gated after the change — 1440: home 0.07 %, beverages 0.04 %, landing 0.02 %, blog 0.29 %; 360: home 0.07 %, beverages 0.13 %, landing 0.11 %, blog 0.13 %; Δh 0, units 0 (one home 1440 run read units off 1 on the £ prices with the display face not yet loaded — fallback-metric widths 36/36/24 px; re-run PASS 0.07 %, units 0).
- Finder: region pills are the authored `<li>` (role=button, tabindex, aria-pressed; label moved into a span — EW7); each café's region is an authored line before its name, kept in the DOM `hidden` as the filter key (`@ew-exempt` — the source shows regions only as pills); free-text search over name, city and address (the source's `data-search`); count and the no-match note are UI strings (`@ew-exempt`, as the source's `<template>`); the search placeholder mirrors its authored label, moved into a visually-hidden `<label>`. Pin, search and placeholder icons are decorative `aria-hidden` SVGs. The list scrolls at 640 px as the source.
- Icons: `icons/cafe-taste.svg`, `cafe-machines.svg`, `cafe-learn.svg`, `cafe-linger.svg` (the source's stroke icons, terracotta `#ba6945` baked in — an `<img>` cannot read the token).
- Event, stat and café lines are inline runs in block wrappers (the source's spans), tag text an inline run in its pill, so the unit geometry and line boxes match; blurb and address keep `text-wrap: pretty` on the line box (the source's `p`).
- Links: `coffee.html` kept absolute to the source (out of plan); `machines.html` → `/frescopa-atelier/machines` (in plan); hash links to the section ids.
- davids-model-lint 🟡 D1 on photo-hero / closing-cta-band (fixed band compositions) and widget (a one-link widget reference is the widget authoring model).
- block-roundtrip --ew (`--styles` = tokens + styles): photo-hero (`--map photo-hero=.cf-hero`), media-split (`#experience`), closing-cta-band (`.cf-cta`), card-grid (first instance, `section.cf-sec:not([id])`) exit 0, EW editable 47/47, dead 0. Residual: the whole-page run exits 2 on the stock `widget` block alone (its JS imports `loadCSS` from aem.js, which the harness cannot inline; the tool lists the widget as code-driven and skips its diff); the 4 🟡 EXTRA `:cafe-*:` are icon tokens the pipeline turns into `span.icon` (delivered `.plain.html` carries the four `icon-cafe-*` spans).
- Unit families `cafe-reason`, `cafe-event`, `cafe-stat`, `cafe-region-pill`, `cafe-location` now build on the EDS DOM (`stardust/replica/units.json`).
- Gates (preview origin): 1440 round 1 1.14 % Δh −7, content MISSING 1, units off (selectors still on the prototype DOM — instrument; `extend` decision recorded with `published-round1-units-selectors.json`); round 2 (hero photo object-position 50 %, flagship meta row was never moved — the move ran before the grids were attached, finder link a flex item, tour eyebrow line box) 0.11 % Δh 0, content 0, units off 34 (p boxes vs the source's spans); round 3 (inline runs) units off 1 (blurb line breaks); round 4 (`text-wrap: pretty` on the line box) → 1440 0.11 % Δh 0, 360 0.23 % Δh 0 (first round), clipped 0, MISSING+HIDDEN 0, units 0; crop header/footer 0 % / 0.01 % (1440), 0 % / 0.18 % (360).
- Foundation request queued: `scroll-behavior: auto` (unique); scoped override `html:has(main .card-grid.finder)` in card-grid.css.

## frescopa-atelier-machines-html (catalog archetype, template `catalog`)

Delivered `/frescopa-atelier/machines` (DA `/frescopa-atelier/machines`), published. Metadata `Template catalog`, `Header Style solid`, `Footer Style ds`. Media: `media/frescopa/hero-machine.jpg` (already hosted, media-reconcile 1 hosted); the five image-less machines keep the source's empty-image placeholder.

| Section | Encoding | Decode tier |
|---|---|---|
| mx-intro | `page-intro crumbs` (reused, new variant) | template-slotted |
| mx-filter | `chip-filter sticky` (reused, new variant) | template-slotted |
| mx-band × 4 | `product-family` (new), one per section with section-metadata `Cat \| <family>` | reconstructive |

- `product-family` (new): rows classified by content, never position — the row with the h2 is the head (heading cell → eyebrow / title / lede, other cell → note label + text); a row with neither heading nor picture is the family label ("Also in this family", the machines after it render as compact rows); every other row is a machine (picture → media, lines before the name → badge + category, list → points with a drawn aria-hidden arrow, currency line → price, link line → action; first other line → blurb). A machine with points = flagship feature; a lone remaining machine = solo card; several = card grid. The grid closes every band (empty when no cards) — the source's empty `.mx-grid` keeps a 2.2rem foot. Visible bands are striped paper / paper-2 and re-striped by a MutationObserver on `hidden` (the source's restripe-on-filter). Buttons: `<strong>` = terracotta, `<em>` = cream (solo), plain link = small text link; trailing → split into `span.arrow`, label into an inline run.
- Authored lines are inline runs in wrappers carrying the type (the source's `p > span` / blockified `span > span`), so unit geometry and line breaks match; the wrappers that stand for a `<p>` keep `text-wrap: pretty`.
- Reused `page-intro`, base rules untouched: appended `crumbs` (the eyebrow slot holds an authored `<ul>` breadcrumb; JS draws an aria-hidden "/" before each later item — a CSS `::before` failed block-roundtrip MISSING EYEBROW "/"; the separator inherits the trail's line box: the base eyebrow `span` rule gave it the body strut, a 9 px step at y 144 in gate round 1; title 1rem below, lede 52ch).
- Reused `chip-filter`, base rules untouched: appended `sticky` (own band pinned under the 72 px header on paper, hairline + blur; list padding 1rem, no list hairline). Filtering verified on the preview against the live source (probe clicks every chip): each chip shows the same bands with the same stripes on both sides.
- Links: `atelier.html` kept absolute to the source (out of plan); breadcrumb Home → `/frescopa-atelier/`; "Join the list" → `#` as on the source.
- davids-model-lint 🟡 D1 on chip-filter (a one-row list is the authoring model of a filter bar, as blog). The family-label row carries an empty media cell so every row has two cells (D3 cleared).
- block-roundtrip --ew (`--styles` = tokens + base64-inlined fonts + styles; `--map page-intro=.mx-intro --map chip-filter=.mx-filter --map product-family=.mx-band`) exit 0, EW editable 3/3 + 18/18 + 15/15 + 10/10 + 10/10, dead 0, duplicated 0. Residual 🟠 EXTRA heading per image-less machine: the placeholder caption clone (aria-hidden) matches the proto's span-wrapped name first.
- delivery-lint clean; localize-links --check PASS; sanitise no-op; plain.html: 1 h1, 0 about:error, 1 img, 0 `/img/`, `data-cat` on all four bands; ai-readability code 100 %.
- Unit families `machines-chip`, `machines-card`, `machines-feature-point` now build on the EDS DOM (`stardust/replica/units.json`).
- Gates (preview origin): 1440 round 1 0.35 % aligned, 9 px step Δh −9 (crumb separator line box) + unit selectors on the prototype DOM → round 2 measured a CDN-cached page-intro.css (`extend` recorded, `round2-stale-cdn.log`) → round 3 units off 6 / missing 5 (block-level p vs the source's inline spans, unwrapped link labels / point text) → round 4 PASS 0.03 % Δh 0; 360 round 1 units off 3 (point text not an inline run) → PASS 0.08 % Δh 0; 1440 confirmation 0.03 %. Clipped 0, MISSING+HIDDEN 0, units 0. Crop header/footer 0 % / 0.02 % (1440), 0 % / 0.02 % (360).
- Re-gated after the variants: beverages 1440 0.04 % / 360 0.13 %, blog 1440 0.29 % / 360 0.13 %, Δh 0, units 0 (recorded numbers).
- No foundation request: the source machines page scrolls `auto` (measured), already shipped by page-intro.css's scoped override.

## Redirects sheet (2026-12-10)
`/redirects.json` (DA sheet, Source / Destination) from `stardust/redirects.tsv`, previewed and published: `/` and `/frescopa-atelier` → `/frescopa-atelier/` (the site lives under the source's project path; the source host root is outside scope), `/frescopa-atelier/index.html` → `/frescopa-atelier/`, and each source `.html` URL → its extensionless page. Live 301s verified; `/` on .page ends 200.
