---
name: "Fréscopa Atelier"
colors:
  background: "#f8f5ee"
  surface: "#f3ede3"
  text-primary: "#2d221b"
  heading: "#5f201e"
  primary: "#ba6945"
  surface-dark: "#211914"
  text-secondary: "#5a4d45"
  border: "#d8cdc3"
typography:
  h1:
    fontFamily: "\"Schibsted Grotesk\", system-ui, sans-serif"
    fontSize: "57.6px"
    fontWeight: 800
  h2:
    fontFamily: "\"Schibsted Grotesk\", system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 800
  h3:
    fontFamily: "\"Schibsted Grotesk\", system-ui, sans-serif"
    fontSize: "19.2px"
    fontWeight: 700
  h4:
    fontFamily: "\"Schibsted Grotesk\", system-ui, sans-serif"
    fontSize: "25.6px"
    fontWeight: 800
  body:
    fontFamily: "\"Hanken Grotesk\", system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  primary: "22px"
  secondary: "32px"
  pill: "999px"
spacing:
  "4": "4px"
  "8": "8px"
  "12": "12px"
  "16": "16px"
  "24": "24px"
  "40": "40px"
  "64": "64px"
  "96": "96px"
  gap: "80px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#f3ece1"
    rounded: "{rounded.pill}"
    padding: "14.25px 24px"
  button-secondary:
    backgroundColor: "{colors.background}"
    textColor: "{colors.heading}"
    rounded: "{rounded.pill}"
    padding: "14.25px 24px"
  button-ghost:
    textColor: "#f3ece1"
    rounded: "{rounded.pill}"
    padding: "14.25px 24px"
  card:
    backgroundColor: "{colors.background}"
    rounded: "{rounded.primary}"
    padding: "24px"
  input:
    backgroundColor: "#322721"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
---

<!-- stardust:provenance
  writtenBy:        stardust:extract
  writtenAt:        2026-12-09T23:28:27Z
  readArtifacts:
    - stardust/current/_brand-extraction.json
    - stardust/current/_computed-styles.json
    - stardust/current/pages/
    - stardust/current/assets/css/
  synthesizedInputs: []
  stardustVersion:  0.55.0
-->

# Fréscopa Atelier

## Overview

A warm, editorial coffee-brand site for the Fréscopa Atelier — an espresso machine that "learns your taste". The look is paper and roast: an off-white paper canvas (`#f8f5ee`) with raised sand panels, burgundy headlines, a terracotta accent for every action, and charcoal bands for the hero photography and closing calls to action. Grotesk type throughout — Schibsted Grotesk at 800 for tight, confident headlines; Hanken Grotesk for calm body copy and uppercase tracked eyebrows. The voice is professional-warm: short sensory sentences, second person, a little wit ("It reads the room. And the calendar."), British spelling.

Signature moves observed across all seven captured pages: full-bleed photo heroes under a dark left-to-right scrim; an uppercase terracotta eyebrow above every section heading; soft 22 px rounded cards with a two-layer warm shadow; pill buttons and pill filter chips; a dark closing band lit by an amber radial glow.

## Colors

All colours are authored in oklch on the source (`tokens/colors.css`); hex values are exact sRGB conversions.

- **background** `#f8f5ee` (`--paper`) — page canvas, card fill.
- **surface** `#f3ede3` (`--paper-2`) — raised/alternate section bands, page intros.
- **text-primary** `#2d221b` (`--ink`) — body text.
- **text-secondary** `#5a4d45` (`--ink-soft`) — ledes, meta, card copy.
- **heading** `#5f201e` (`--burgundy`) — headlines, logo, active chips.
- **primary** `#ba6945` (`--terracotta`) — primary buttons, eyebrows, links; hover `--terracotta-deep` `#9c5233`.
- **surface-dark** `#211914` (`--charcoal`) — footer, closing CTA bands, dark sections; text on it is `--cream` `#f3ece1`.
- **border** `#d8cdc3` (`--line`) — hairlines on light.
- Detail colour `--amber` `#ebad54` appears only in glows, stars and small highlights — never body text.

## Typography

- **Headings:** Schibsted Grotesk, weights 800 (h1, h2, h4) and 700 (h3); tight leading (1.03–1.15) and −0.02em tracking. Fluid clamp() scale — at 1440 px: h1 57.6–64 px, h2 56 px, h4 25.6 px, card h3 19.2–24 px.
- **Body:** Hanken Grotesk 400 at 17 px / 1.55, large ledes 21 px / 1.62; buttons 600 at 15 px.
- **Eyebrows/labels:** Hanken Grotesk (the `--font-mono` role) uppercase, 0.75 rem, 0.2em tracking, terracotta.
- Both faces are open Google Fonts, captured as woff2 under `stardust/current/assets/fonts/`.

## Layout

Content column capped at 1120 px (`--content`; wide 1320 px, narrow 760 px) inside a fluid gutter `clamp(1.25rem, 0.4rem + 3vw, 3rem)`. Sections breathe with `clamp(4.5rem, 3rem + 6vw, 9.5rem)` vertical padding. Two-column splits use an 80 px gap at desktop and stack on mobile. Spacing steps on a 4 px base: 4, 8, 12, 16, 24, 40, 64, 96.

## Elevation & Depth

Three warm, brown-tinted shadow levels: `--shadow-sm` for buttons and chips, `--shadow-md` for cards (and button hover), `--shadow-lg` for the header menu and modal surfaces. Dark photo sections get depth from gradient scrims rather than shadows.

## Shapes

22 px radius for cards and media, 32 px for large feature panels, 999 px pills for buttons, chips and inputs, circles for icon buttons. Small 8–14 px radii on calendar cells and minor controls.

## Components

- **Site header** — fixed; transparent with a light logo over dark heroes, paper fill once scrolled; five nav links (The Atelier, Machines, Beverages, Café, Journal) and search/account/bag icon buttons.
- **Site footer** — charcoal; logo + blurb + newsletter pill form, three link columns (Shop, Company, Support), legal line and social icons.
- **Photo hero**, **page intro**, **media split**, **card grid**, **product family**, **flavour DNA** radar card, **chip filter** and the **closing CTA band** — see `components/`.
- **Buttons** — primary terracotta pill, secondary paper pill with small shadow, ghost cream-outline pill on dark.

## Do's and Don'ts

- Do keep every headline in burgundy Schibsted 800 with an eyebrow above it.
- Do keep terracotta for actions only; amber only for detail.
- Do keep photography warm and full-bleed in heroes, rounded (22 px) elsewhere.
- Don't introduce pure black or pure white surfaces — the palette is paper and charcoal.
- Don't set body copy in the heading face or headlines in a serif.
