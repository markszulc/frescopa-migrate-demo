# Rollout report — frescopa-atelier → aem-eds (2026-12-10)

```
rollout — https://markszulc.github.io/frescopa-atelier/ → aem-eds (main--bc0af512--aemcoder.aem.live)
Pages       6 total · 6 verified · 0 deployed · 0 pending · 0 content-pending · 0 stale
Templates   6 (landing 1/1 · program 1/1 · listing 1/1 · catalog 1/1 · category 1/1 · unique 1/1)
Blocks      8 total · 8 converted · 0 pending
Quality     health 100/100 · open P1 0 / P2 0 / P3 0 (6 source-parity P2: no JSON-LD on the source)
Pixel table prototypes 6/6 PASS (1440 + 360) · deployed 6/6 PASS (pixel-only 6/6) at 1440 and 360 — gates/{prototypes,all}-{1440,360}/summary.md; wide 2560 6/6
Design      drift advisory only, not run as a gate
To deliver  none
Content     0 pages awaiting content track
```

What's missing: nothing in scope. Out of scope by the fixed page plan: two template-placeholder URLs from discovery (`{{ featured.href }}`, `{{ post.href }}`) and the duplicate `index.html` (redirected to `/frescopa-atelier/`). Link targets `atelier.html`, `coffee.html`, `article.html` stay on the source site (direction.md decision).

Redirects: `/redirects.json` (8 rows) live — `/` and the source `.html` URLs forward to the delivered pages.

## Owner actions
- Newsletter signup (footer, every page): the source posted nowhere; connect it to a mailing-list endpoint when you have one (decision D-1).
- Analytics, tags and consent: carried over with every part disabled (the source loaded none); enable parts in `stardust/martech-contract.json` per `stardust/martech-handoff.md`.
- Pages linked from the site but outside this migration (`atelier`, `coffee`, `article`) still point at the GitHub Pages site; migrate them in a later pass if wanted.

## Dynamic parity
# Dynamics parity check — https://main--bc0af512--aemcoder.aem.live — 2026-12-10T05:09:29.581Z

Replayed 15 checks over 6 features · pass 15 · fail 0. Flows, not presence.

| feature | class | status | check | result | detail | third-party requests |
|---|---|---|---|---|---|---|
| client-rendered design-system pages | CR | done | dom-count | PASS | 1 × main h1 (min 1) |  |
| client-rendered design-system pages | CR | done | dom-count | PASS | 1 × main h1 (min 1) |  |
| client-rendered design-system pages | CR | done | dom-count | PASS | 1 × main h1 (min 1) |  |
| client-rendered design-system pages | CR | done | dom-count | PASS | 1 × main h1 (min 1) |  |
| client-rendered design-system pages | CR | done | dom-count | PASS | 1 × main h1 (min 1) |  |
| client-rendered design-system pages | CR | done | no-page-errors | PASS | none on 6 page(s) |  |
| footer newsletter signup (rows 2 + 3 merged) | F | interim | dom-count | PASS | 1 × form.signup input[type=email] (min 1) |  |
| footer newsletter signup (rows 2 + 3 merged) | F | interim | dom-count | PASS | 1 × form.signup input[type=email] (min 1) |  |
| café tour request widget | F | done | dom-count | PASS | 5 × .widget form, .widget button (min 5) |  |
| flavour-DNA radar, morning calendar, chip filters | W | done | dom-count | PASS | 1 × .flavour-dna svg (min 1) |  |
| flavour-DNA radar, morning calendar, chip filters | W | done | dom-count | PASS | 1 × .flavour-dna.calendar (min 1) |  |
| flavour-DNA radar, morning calendar, chip filters | W | done | dom-count | PASS | 1 × .flavour-dna svg (min 1) |  |
| flavour-DNA radar, morning calendar, chip filters | W | done | dom-count | PASS | 6 × .chip-filter-bar [role=button] (min 6) |  |
| flavour-DNA radar, morning calendar, chip filters | W | done | dom-count | PASS | 5 × .chip-filter-bar [role=button] (min 5) |  |
| martech: consent + tag routing | T | scaffolded-off | martech | PASS | no tag host requested (0 gated · 0 cross-site host(s) blocked) |  |

## Features without checks

- header cart icon + displayed prices (X) — done
