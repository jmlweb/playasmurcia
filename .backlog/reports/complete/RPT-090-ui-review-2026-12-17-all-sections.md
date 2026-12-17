---
id: RPT-090
title: UI review 2026-12-17: all sections
type: finding
severity: medium
status: triaged
created: 2026-12-17
triaged: 2026-12-17
task-id: TSK-209
---

Design critique of every route type, from Playwright captures at 1280×800 and 375×812 (`scripts/screenshot.ts --full-page --scroll`), read against `docs/ui-guidelines.md` and `DESIGN.md`.

Pages audited: `/`, `/explorar`, `/municipios`, `/municipios/cartagena`, `/colecciones`, `/colecciones/calas-escondidas`, `/playas/cala-cortina`, `/cuando-ir`, `/donde-alojarse`, `/gr-92`, 404 (`/no-existe`).

Fixed in the same session (not part of any task): GR-92 added to the homepage "Planifica tu viaje" section; ISO consultation date and non-underlined source links in the beach accessibility panel; brochure-style hero subtitles on `/colecciones` and `/municipios`; missing full stop in the `/gr-92` hero subtitle; `--scroll` flag in `scripts/screenshot.ts`.

## Design Directive: Cross-cutting

### Critical (must fix)

- **Hero photo reuse**: `hero-municipios` is the hero of `/municipios`, `/cuando-ir`, `/donde-alojarse` and `/gr-92` (`src/routes/cuando-ir.tsx:70`, `src/routes/donde-alojarse.tsx:115`, `src/routes/gr-92.tsx:77`), and `hero-colecciones` is the hero of `/colecciones` and of every `/colecciones/$slug` (`src/routes/colecciones/$slug.tsx:166`). Five pages open on one mountain photo, so they read as the same page. The guidelines forbid it ("Uniqueness: do not reuse the same image on an index and its detail pages").
  **Fix**: one hero per guide page (a seasonal shot for `/cuando-ir`, a town seafront for `/donde-alojarse`, a coastal path for `/gr-92`), and each collection detail takes the cover of its best-scored beach (`pictureQualityScore` 3), the way `/municipios/$slug` already does.

### Important (should fix)

- **Guides are not in the navigation**: `/cuando-ir`, `/donde-alojarse` and `/gr-92` are reachable only from the footer and the last homepage section. The navbar lists Hoy, Todas las playas, Municipios and Colecciones.
  **Fix**: add one "Guías" entry to the navbar (popover on desktop, group in the mobile panel) with the three guides.
- **Cover photo quality**: several covers break the photo-selection rule (daylight, water and sand visible, no high-rise close-ups): "Mar Mediterráneo" (apartment blocks), "Playas para perros" (blurred, no subject), "Deportes acuáticos" (overcast grey) on `/colecciones`; San Pedro del Pinatar (dusk, underexposed) and Santiago de la Ribera (overcast) on `/donde-alojarse`.
  **Fix**: pin a cover by hand for these five, or raise the selection floor so score-2 photos never win a cover.

### Refinement (nice to have)

- **Lazy sections in screenshots**: scroll-reveal sections and lazy images are blank in a plain full-page capture. Solved for audits by `--scroll`; no user impact.

## Design Directive: Homepage (`/`)

### What Works Well

- The coast chart is the best thing on the site: real data as the visual, no decoration.
- Hero stays short; the municipality heading clears the fold on both viewports.
- Featured cards carry live weather without clutter; pills never wrap.

### Refinement (nice to have)

- "Planifica tu viaje" cards use an 8px radius and a border with no shadow, unlike every other clickable card (16px, resting shadow). Either adopt the card treatment or make them plain link rows.

## Design Directive: Explorer (`/explorar`)

### What Works Well

- Filter sidebar hierarchy (rows, segmented controls) is calm and scannable; the results line states count and page.
- Mobile sticky bar keeps Filtros, count and Lista/Mapa in one row.

### Refinement (nice to have)

- Cards without tags in the body are shorter in content but stretch to row height, leaving a blank lower third (e.g. Playa El Arenal). Acceptable; revisit only if the fact line gains a third datum.

## Design Directive: Municipality index (`/municipios`)

### Important (should fix)

- On a 375px screen the eight cards take about 4,200px, each a 230px photo for one name and one count. The homepage solves the same list with compact rows (`MunicipalityRow`).
  **Fix**: below `sm`, render the compact row used on the homepage; keep the photo cards from `sm`.

### What Works Well

- Desktop grid of 4×2 fits one screen; the photos are distinct and the name scrim is legible.

## Design Directive: Municipality detail (`/municipios/cartagena`)

### What Works Well

- "Hoy en Cartagena" as the index of the zones, and the facts panel after the beaches, is the right order.
- Sources are stated next to every figure.

### Refinement (nice to have)

- With 14 zones and uniform winter weather the strip repeats "15° 21 km/h" fourteen times. When every zone agrees, say it once in the sources line and keep the rows as name and count.

## Design Directive: Collection index (`/colecciones`)

### Important (should fix)

- On a 375px screen the 14 cards take about 7,400px. Same problem and same fix as `/municipios`: compact rows below `sm`.
- "Playas por mar" holds two cards in a four-column grid, so half the first row is empty at 1280px.
  **Fix**: give the two seas a two-column row of their own (wider cards), or fold them into the main grid as its first two items.
- Card descriptions are clamped to two lines and end mid-sentence ("…entre acantilados y…") (`src/features/collections/collection-card.tsx:45`).
  **Fix**: write one-line descriptions of at most 70 characters for the cards and keep the long text for the detail hero.

## Design Directive: Collection detail (`/colecciones/calas-escondidas`)

### Important (should fix)

- Under "Recomendados" the first and fourth cards have no photo, so the page opens on a gradient placeholder. Five of the first nine cards are placeholders.
  **Fix**: in the recommended order, beaches with a photo come before beaches without one. TSK-194 covers finding the missing photos.
- Hero subtitle runs two lines on desktop and three on mobile; the guideline is one line on desktop.
  **Fix**: use the short card description proposed above.

## Design Directive: Beach detail (`/playas/cala-cortina`)

### Important (should fix)

- The accessibility panel prints the source's raw strings: "Temporada: Del 15/06/24 al 01/10/24" and "Horario: Del 01/07 al 31/08 De 11:00h a 19:00h" under a heading that says 2026 (`src/features/beaches/accessibility-panel.tsx:60`). Two-digit years from 2024 under a 2026 label read as an error.
  **Fix**: parse season and hours at fetch time and print them as "Del 15 de junio al 1 de octubre de 2024" and "11:00–19:00", in the format of the lifeguard hours above; when the season year differs from the sheet year, say so.
- The category "No practicable parcialmente equipada" is FAMDIF jargon with no explanation.
  **Fix**: add one line under it that says what the category means for a wheelchair user.
- "Q de Calidad · Temporada 2024" sits beside "Bandera Azul · Temporada 2026" with no sign that it is two seasons old.
  **Fix**: mark certifications older than the current season as "última concesión: 2024", or drop them.

### Refinement (nice to have)

- "Socorrista en temporada: Sí" takes a full row with two empty columns, followed by the lifeguard hours, which already answer the question. Merge them into one fact.

### What Works Well

- True-colour hero with the conditions line is exactly the promise of the page.
- The side rail (directions, forecast, sun) answers "should I go today" without scrolling.
- Unboxed sections between hairlines keep a long page light.

## Design Directive: Guides (`/cuando-ir`, `/donde-alojarse`, `/gr-92`)

### Important (should fix)

- `/gr-92` closes on a band titled "Las playas del camino" that holds one generic pill ("Ver todas las playas"). The headline promises the beaches and the band does not show them.
  **Fix**: list the beaches at the stage points as compact beach cards (the Nearby Beaches pattern), or rename the band to what it is.

### What Works Well

- The year charts are the model for data on this site: zero-based bars, printed values, one accent.
- The stage strip drawn to scale explains the trail at a glance.
- "No recomendamos hoteles" in the hero sets the right expectation.

## Design Directive: 404

### What Works Well

- Follows the guideline: dark numeral, search, two actions. Nothing to change.

Critical: 1, Important: 10, Refinement: 4
