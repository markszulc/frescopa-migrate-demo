# Canon change requests (canon frozen after Journal)

## machines — img-slot default aspect-ratio
- Live `image-slot` computes `aspect-ratio: 3 / 2` with `height: 100%` (measure.mjs, machines.html: solo media 511×341 at 1440). canon `.img-slot` lacks the aspect-ratio; harmless where the parent box is definite (Journal), it sizes the row where it is not (machines solo cards: −41 px).
- Worked around page-locally: `.mx-band .img-slot { aspect-ratio: 3 / 2; }`. Back-port: add `aspect-ratio: 3 / 2` to canon `.img-slot`.

## beverages (frescopa-atelier-beverages-html)
- `html { scroll-behavior: smooth }` in canon.css comes from home's atelier.css; the design-system pages (`fr-hdr` family) declare none. Worked around page-locally (`html { scroll-behavior: auto }`); back-port as a `header--solid`-family override.
- Source global `a:hover { color: var(--terracotta-deep) }` beats `.fr-btn` colour on the ds pages, so `.fr-btn` link text darkens on hover (observed by motion-observe). Worked around page-locally for `.bev-row a.btn`, `.bev-cta a.btn`.

## machines — DS-page link hover colour
- Live DS pages (machines, blog, beverages…) load `_ds/tokens/base.css` with `a:hover { color: var(--terracotta-deep); }`, which also wins over `.fr-btn` / `.fr-link` colours (motion-observe: machines "View the Atelier" hover colour cream → terracotta-deep, 350 ms). Home (atelier.css) has no such rule.
- Worked around page-locally: `.sc-host > section a:hover { color: var(--terracotta-deep); }` in the machines CSS. Back-port: a DS-page scoped rule in canon (e.g. `.sc-host a:hover`), header/footer overrides kept; `.fr-link:hover` keeps terracotta.

## atelier story (frescopa-atelier-landing-html) — DS overlay header
- landing.html uses `header.fr-hdr` in its OVERLAY form: transparent and cream over the photo hero, `is-scrolled` (paper 90 %, ink, 30 px logo, normal nav tracking) once scrolled, and never tucked away (motion-observe header timeline: no hide class across the traversal). canon.js adds `is-hidden` past 480 px for any `data-header` other than `solid`.
- Worked around page-locally: `header header--solid header--ds` with `data-header="ds"`, plus `.header--ds:not(.is-scrolled){background:transparent;box-shadow:none}` and `.header--ds.is-hidden{transform:none}`. Back-port: a canon `data-header="overlay-static"` mode (scroll morph without hide).
- Also page-local, same as machines/beverages: DS `a:hover` terracotta-deep (buttons included, `.link` keeps terracotta), `.btn` line-height 1, ghost hover border 55 %, `html { scroll-behavior: auto }`, `.eyebrow--plain::before { display: none }`, flavour-DNA styles copied from frescopa-atelier.css (back-port: move `.dna*` into canon).
