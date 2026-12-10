# Learnings — frescopa-atelier replica run (2026-12)

### Published-origin gate read a stale edge copy after a block CSS fix
- failure class: stale-edge (gate measures the CDN, not the repo)
- evidence: C-deliver gate-all, machines at 1440 and 360 failed only on Δh −9 / units while aem.live served the previous page-intro.css and product-family.css (Cloudflare HIT, max-age 7200); admin cache + code purges returned 200 and the edge kept the old files; a query-busted fetch matched the repo. Re-gated 0.03 % / 0.08 % Δh 0 once the copies expired (~2 h). `gate-all --skip-existing` then still reused the stale eds.png at 360 until `--recapture-eds`.
- proposed change: `skills/replica/reference/source-fidelity-gate.md` § The published-origin gate — before a published re-gate after a code edit, compare the served CSS hash (cache-busted vs plain) and re-shoot with `--recapture-eds` for pages whose blocks changed; `gate-all.mjs` reuse key could include the served CSS ETag
- status: pending

### verify.mjs counts the widget block's code-fragment link as a broken page link
- failure class: false-fail (verifier link model)
- evidence: E-full-site, cafe: `/widgets/cafe-tour.html` (authored link the widget block resolves from the code bus, 200 on aem.live) reported "broken internal links"; page recorded verified by hand with the evidence
- proposed change: `skills/rollout/scripts/verify.mjs` checkLinks — skip `/widgets/` hrefs (or GET unknown root-relative hrefs and accept a 200) instead of matching only coverage paths
- status: pending

### Site under a project path needs a root redirect
- failure class: path-safety (root `/` 404 on a GitHub Pages project site)
- evidence: source lives at markszulc.github.io/frescopa-atelier/ (host root 404, outside scope); EDS `/` 404'd until the redirects sheet carried `/` and `/frescopa-atelier` → `/frescopa-atelier/`
- proposed change: `skills/rollout/SKILL.md` § Phase D — name the project-path case beside "the source root redirects": when every page sits under one path prefix, the sheet carries `/` → that prefix
- status: pending
