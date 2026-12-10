---
_provenance:
  writtenBy: stardust:replica
  writtenAt: 2026-12-09T23:29:57Z
  againstInput: https://markszulc.github.io/frescopa-atelier/index.html
  readArtifacts:
    - stardust/current/design/
---

# Direction — preserve mode (same-design migration)

Mode: PRESERVE. The target spec is the captured current state of https://markszulc.github.io/frescopa-atelier/index.html,
promoted verbatim (no direct invocation, no creative decisions).

Promoted: stardust/current/design/ → design/ (at 2026-12-09T23:29:57Z).

Permitted deltas: ONLY the entries of stardust/replica/inconsistency-register.md
(empty — pure replica).

Fidelity: ia verbatim · design verbatim · content verbatim.

Hands-off: activated 2026-12-09T23:29:57Z (--hands-off on stardust:replica); every interactive gate auto-resolves, quality gates unchanged.

## Delivery scope and paths (handoff, 2026-12-10)
- Delivered: the six captured pages, at their source paths under `/frescopa-atelier/` (URL-literal rule): `/frescopa-atelier/` (home), `landing`, `blog`, `machines`, `beverages`, `cafe`.
- Not delivered as documents (3 of 9 discovered): `index.html` (duplicate of the home page → redirect to `/frescopa-atelier/`) and the two `{{ featured.href }}` / `{{ post.href }}` template-placeholder URLs (404 on the source; unrendered template literals, not pages).
- The host root `/` has no source page in scope (the source is a project site under `/frescopa-atelier/`): the redirects sheet carries `/` → `/frescopa-atelier/`.

## Decision — link targets outside the page scope (E2, 2026-12-10)
Scope extension, kept pointing at the source site (the run's page scope is fixed; all three answer 200 there): `https://markszulc.github.io/frescopa-atelier/atelier.html` (7 links), `coffee.html` (2), `article.html` (1). No delivered href 404s: every root-relative and absolute href on the six pages, `/nav` and `/footer` GETs 200 on aem.live.
