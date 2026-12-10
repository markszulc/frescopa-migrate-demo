---
id: header
version: 0.1.0
lifecycle: interim
---

# Header

## 1. Requirements

## 2. Rules and reasons

the Fréscopa site header (fixed bar: brand, primary nav, utility icons, drawer).
Contract: design/components/site-header.json

Reads the /nav document (or the page's `nav` metadata path): section 1 = brand link
(two logo icons + its accessible name), section 2 = the primary nav list, section 3 =
the utility list (icon + label per item). Authored nodes are moved, never rebuilt.

Page metadata `Header Style` selects the variant (stardust/runtime-contract.json):
  overlay (default) — transparent over a photo hero, solid once scrolled past 12px,
                      tucked away while scrolling down past 480px (home)
  solid             — always solid (inner pages)
  scroll            — transparent at the top, solid past 12px, never tucked away (café)
  ds                — design-system header: as overlay, but never tucked away (landing)
