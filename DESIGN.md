---
name: Playas de Murcia
description: A calm, sourced coastal reference for choosing a beach in the Región de Murcia.
colors:
  harbour-teal: '#14637e'
  channel-teal: '#1a7d9e'
  duotone-teal: '#2e9aba'
  deep-channel: '#104f65'
  hull-teal: '#0c3c4d'
  night-water: '#082935'
  abyss: '#041a23'
  chart-night: '#0a1927'
  sounding-blue: '#a3d5e8'
  shallow-water: '#f0f7fa'
  buoy-coral: '#f0806e'
  lantern-coral: '#f6a395'
  dry-sand: '#fefcf8'
  wet-sand: '#fdf6eb'
  chart-white: '#ffffff'
  ink: '#101828'
  storm-ink: '#364153'
  slate-ink: '#4a5565'
  fog: '#6a7282'
  hairline: '#e5e7eb'
  flag-green: '#00bc7d'
  flag-yellow: '#fdc700'
  flag-red: '#fb2c36'
  flag-closed: '#8b0836'
typography:
  display:
    fontFamily: 'DM Serif Display, Georgia, Times New Roman, serif'
    fontSize: '3.75rem'
    fontWeight: 400
    lineHeight: 1
    letterSpacing: '-0.025em'
  headline:
    fontFamily: 'DM Serif Display, Georgia, Times New Roman, serif'
    fontSize: '2.25rem'
    fontWeight: 400
    lineHeight: 1.11
    letterSpacing: '-0.025em'
  title:
    fontFamily: 'Inter, SF Pro Display, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 600
    lineHeight: 1.56
  body:
    fontFamily: 'Inter, SF Pro Display, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: 'Inter, SF Pro Display, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.43
  meta:
    fontFamily: 'Inter, SF Pro Display, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
    fontSize: '0.8125rem'
    fontWeight: 400
    lineHeight: 1.54
  chart-label:
    fontFamily: 'Inter, SF Pro Display, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
    fontSize: '0.6875rem'
    fontWeight: 500
    lineHeight: 1.45
  chart-axis:
    fontFamily: 'Inter, SF Pro Display, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
    fontSize: '0.625rem'
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: 'Inter, SF Pro Display, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: '0.2em'
rounded:
  sm: '4px'
  lg: '8px'
  xl: '12px'
  2xl: '16px'
  full: '9999px'
spacing:
  xs: '6px'
  sm: '8px'
  md: '12px'
  lg: '16px'
  xl: '24px'
  2xl: '48px'
  section: '64px'
  section-lg: '80px'
components:
  button-primary:
    backgroundColor: '{colors.harbour-teal}'
    textColor: '{colors.chart-white}'
    typography: '{typography.caption}'
    rounded: '{rounded.full}'
    padding: '10px 20px'
  button-primary-hover:
    backgroundColor: '{colors.deep-channel}'
  chip:
    backgroundColor: '{colors.chart-white}'
    textColor: '{colors.storm-ink}'
    typography: '{typography.caption}'
    rounded: '{rounded.full}'
    padding: '6px 12px'
  chip-selected:
    backgroundColor: '{colors.harbour-teal}'
    textColor: '{colors.chart-white}'
    rounded: '{rounded.full}'
    padding: '6px 12px'
  beach-card:
    backgroundColor: '{colors.chart-white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.2xl}'
    padding: '24px'
  input-search:
    backgroundColor: '{colors.chart-white}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.full}'
    padding: '14px 44px 14px 48px'
  nav-bar:
    backgroundColor: '{colors.chart-night}'
    textColor: '{colors.sounding-blue}'
    typography: '{typography.caption}'
  footer:
    backgroundColor: '{colors.night-water}'
    textColor: '{colors.sounding-blue}'
---

# Design System: Playas de Murcia

## Overview

**Creative North Star: "The Harbour Pilot Book"**

A pilot book is what a sailor trusts before entering a harbour: calm, exact, written from observation. Playas de Murcia works the same way. The mood is calm, sunlit and reliable. Photographs carry the warmth of the coast, and the interface stays quiet around them so that facts read as facts.

The system pairs one serif voice, used for page and section headings, with a plain sans for everything a person needs to scan. Deep teal frames the page at the top and bottom, warm sand holds the content, and the beach photo is the only saturated thing in view. Density is moderate: generous around sections, tight and tabular inside data.

This is a reference, not a brochure. It rejects tourism-board gloss with slogans over stock sunsets, the ad-shaped urgency of booking and listing portals, and the dated template of a blurred glass panel centered over a hero photo.

**Key Characteristics:**

- Deep teal chrome around warm sand content.
- Real photographs as the main source of color.
- One serif for headings, one sans for all data.
- Flat by default, with lift reserved for what is clickable.
- Rounded, pebble-smooth controls that change color rather than move.

## Colors

A cool teal scale taken from deep water, a warm sand neutral, and one small coral note.

### Primary

- **Harbour Teal** (`ocean-600`): Links, selected filters, standard buttons and the overline text.
- **Channel Teal** (`ocean-500`): Focus rings, count badges and the filled steps of neutral meters. Never a button fill.
- **Duotone Teal** (`ocean-400`): The multiply layer in duotone heroes.
- **Deep Channel** (`ocean-700`): Hover state of Harbour Teal surfaces and the top of the no-photo gradient.
- **Hull Teal** (`ocean-800`): The middle of the compact hero gradient, which runs from Night Water to Deep Channel, and the navigation popovers.
- **Night Water** (`ocean-900`): Footer, hero base color and the bottom of the no-photo gradient.
- **Abyss** (`ocean-950`): Hero scrims over photographs.
- **Chart Night** (`nav`): The navigation bar. The source value is a `color-mix` in oklab of `ocean-950` and `slate-900`.
- **Sounding Blue** (`ocean-200`): Resting text on dark chrome and `::selection` background.
- **Shallow Water** (`ocean-50`): Tinted panels and hover fill on bordered pill links.

### Secondary

- **Buoy Coral** (`coral-400`): The short overline bar before section labels. Nothing larger.
- **Lantern Coral** (`coral-300`): The tracked group labels of the footer only. It does not clear 4.5:1 over photographs: measured at 375px it dropped to 2.2:1 on the duotone hero and 1.6:1 on a true-color photo. Hero eyebrows are always white, over a scrim that reaches them.

### Neutral

- **Dry Sand** (`sand-50`): Default page background.
- **Wet Sand** (`sand-100`): Alternate section background and warm chips.
- **Chart White** (`white`): Card and control surfaces.
- **Ink** (`gray-900`): Headings and high-emphasis text.
- **Storm Ink** (`gray-700`): Chip and control text on white.
- **Slate Ink** (`gray-600`): Secondary text and metadata, the floor at 13px.
- **Fog** (`gray-500`): Captions at 14px and above.
- **Hairline** (`gray-200`): 1px dividers and chip borders.

### Signal

- **Flag Green, Flag Yellow, Flag Red, Flag Closed** (`emerald-500`, `yellow-400`, `red-500`, `rose-900`): Live 112 flag dots only. They always sit next to a text label.
- Advisories use a light amber panel (`amber-50` with `amber-300` border and `amber-900` text).

### Named Rules

**The Signal Is Not a Fact Rule.** Red and traffic-light hues mark danger, closures and live flags only. Neutral attributes such as occupancy, access level or child suitability use neutral text or a teal meter.

**The Single Buoy Rule.** Coral is a marker, not a surface. It never fills a button, card or section.

**The Coastal Hues Rule.** Thematic variation stays inside `ocean`, `sand`, `coral`, `teal`, `cyan`, `sky` and `amber`. Purple, pink, indigo, rose and other unrelated hues do not enter. Categories differ by lightness and saturation inside this set.

## Typography

**Display Font:** DM Serif Display (with Georgia, Times New Roman)
**Body Font:** Inter (with SF Pro Display and the system sans stack)

**Character:** A high-contrast serif gives each page the voice of a printed guide, and a neutral grotesque keeps all data legible at small sizes.

### Hierarchy

- **Display** (400, 2.25rem mobile to 3.75rem at `lg`, line-height 1): The homepage `h1` only. Index pages stop at 3rem and detail pages at 2.25rem to 3rem.
- **Headline** (400, 1.875rem to 2.25rem): Section `h2`.
- **Title** (600, 1.125rem): All card titles and sidebar sub-headings set in Inter.
- **Body** (400, 1rem to 1.125rem, line-height 1.5): Descriptions and practical notes.
- **Caption** (400 to 500, 0.875rem): Metadata, filters and buttons.
- **Meta** (400, 0.8125rem): Secondary facts and source lines, in Slate Ink or darker.
- **Chart label** (400 to 500, 0.6875rem) and **Chart axis** (400, 0.625rem): Axis, scale, month and bar-value labels inside charts, plus the sea names of the Coast Chart on phones. Nothing else goes below 0.75rem.
- **Label** (600, 0.75rem to 0.875rem, 0.05em to 0.2em tracking, uppercase): Eyebrows and field labels.

### Named Rules

**The One Weight Rule.** DM Serif Display ships Regular 400 only. Never apply a bold or semibold utility to it, because the browser synthesizes the weight.

**The Stable Object Rule.** The same object keeps the same typeface everywhere. Serif stops at `h1` and `h2`, and a card title is always Inter. The Coast Today and Zone Today headings are the only exceptions.

## Layout

Content sits in a centered container of 1280px (`max-w-7xl`) with side padding of 16px, 24px and 32px as width grows. Backgrounds run full-bleed while content stays inside. Sections stack on a 64px to 80px vertical rhythm, and static blocks inside a page use a 48px rhythm separated by hairlines.

Card grids run three columns on desktop, two on tablet and one on mobile. On the homepage the towns are compact rows beside the coast chart from `lg`, and below it in two columns from `sm` and one on phones. The `/municipios` and `/colecciones` indexes use compact rows below `sm`, with a thumbnail, the name and the count, and photo cards from `sm` up. On `/colecciones` the two seas share a two-column row of wide cards. Collection descriptions stay at 60 characters or fewer so a card never cuts them. The beach detail page uses a two-thirds main column plus a sticky side rail for today's decision: the directions button, any lifeguard warning, the forecast and the 112 flag. On phones the rail comes first, directly under the hero. The main column runs description, practical facts, gallery, services, activities, one "Cómo llegar" section (access text, map and directions) and contact. The explorer uses a sticky filter sidebar at desktop widths and a slide-in filter panel on mobile. Layouts are mobile-first and checked at 375px, 768px and 1280px.

Heroes come in four height tiers: homepage `min(44svh, 400px)` on phones and `min(56svh, 480px)` from `sm` up, enough photo above the text to set the place without pushing the coast chart section down, beach detail `min(38svh, 300px)` on phones and `min(60svh, 560px)` from `sm` up, photo listing 320px on phones and 420px from `sm` up, and compact gradient for pages and beaches with no photo. Text anchors bottom-left inside the container. The first content after any hero starts 32px below it, 48px from `sm` up, on every route.

### Named Rules

A duotone hero multiplies the grayscale photo by `ocean-400` under a bottom-weighted Abyss gradient, so white text passes contrast on any photo. Photos that end up too dark take the `soft` tone (explorer) or the brighter `lifted` tone (Lorca and Mazarrón). A hero subtitle stays at one line on desktop and about two on phones.

**The True Color Rule.** A specific beach appears in real color. Duotone treatment belongs to index and listing heroes, which speak for a place rather than one beach.

**The No Panel Rule.** Hero text sits on the photo with a bottom scrim. No centered glass or blurred box goes behind it.

## Elevation & Depth

Depth means interactivity. The page is flat tonal layering of sand, white and teal, and a shadow appears only where something can be pressed or opened. Clickable cards rest on a soft shadow with a faint ring, and lift further on hover. Dark popovers and the hero search bar use stronger shadows because they float above photographs.

### Shadow Vocabulary

- **Resting card** (`box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`): Clickable cards, with a 1px `gray-200` ring at 60% alpha.
- **Raised card** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`): Card hover and the hero search bar.
- **Floating panel** (`box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25)`): The navigation popover.

### Named Rules

**The Lift Means Clickable Rule.** If nothing happens when you press it, it does not get a shadow. Static content sits unboxed between hairlines. The beach side-rail panels are flat Shallow Water, with no shadow, border or gradient.

## Shapes

Forms are smooth and water-worn. Interactive controls are full pills, containers use a 16px curve, and inner data tiles step down to 12px. Small 4px corners exist only for focus outlines and inline links. Photos clip to their container, and galleries use the same 16px curve.

Hairlines stay at 1px. Dashed borders are reserved for empty states.

## Components

The whole set is smooth as beach pebbles: rounded, tactile and quiet, changing color rather than moving.

### Buttons

- **Shape:** Full pill.
- **Primary:** Harbour Teal with white text at 14px semibold, used on every page. There is one filled button style: no larger or lighter variant, and no shadow.
- **Hover / Focus:** Color shift in 150ms with no transform. Focus uses a 2px ring in `ocean-500` with 2px offset.
- **Secondary:** A bordered pill with `ocean-200` border and Harbour Teal text that fills with Shallow Water on hover, used for back links.

### Chips

- **Filter chip:** White with a Hairline border and Storm Ink text. It selects to solid Harbour Teal with white text. Used in `ChipFilterBar`.
- **Segmented control:** One outlined pill split by hairlines, used for Acceso and Ocupación.
- **Filter row:** Full-width row split by hairlines, with the label left and a tabular Slate Ink count right that appears on hover or keyboard focus, and stays visible on touch screens, where hover does not exist. It selects to Harbour Teal text with a check on a Shallow Water fill. Used for unordered options in the explorer.
- **Photo pill:** `white/95` with Ink text at 12px, maximum two per card and never wrapping.
- **Body tag:** 12px outline chip with a Hairline border. It carries the tags that do not fit on the photo.

### Cards / Containers

- **Corner Style:** 16px.
- **Background:** Chart White.
- **Shadow Strategy:** Resting card, raised on hover. Used for clickable items only.
- **Border:** Ring of `gray-200` at 60% alpha, shifting to `ocean-200` on hover.
- **Internal Padding:** 24px under a 3:2 photo.
- **Hover:** A 4px lift under `motion-safe` with shadow and ring over 500ms. Compact rows do not lift: shadow and ring only, over 200ms. The photo scales to 1.05 under `motion-safe` and the title shifts to Harbour Teal.
- **No photo:** An intentional Deep Channel to Night Water gradient with a quiet icon, never a gray box.
- **Collection and sea cards:** One treatment for both: a 4:3 photo, title, short description and beach count. No two cards share a cover.
- **Municipality card:** A 4:3 photo with the name and beach count over a scrim at its base.
- **Homepage lead card:** Text on the photo over a scrim that belongs to the text block, so it reaches the white label at any card height and leaves the rest of the photo clear, with the same weather and flag pills as a Beach Card along the top and the same length and sand fact line. The "Imprescindible" label disappears on a red flag or closure.

### Inputs / Fields

- **Style:** Search is a white pill with a `white/30` border and raised shadow, built to sit on heroes, with a 20px leading icon.
- **Focus:** Shadow grows, plus the standard visible ring.
- **Sort select:** Compact white pill with a Hairline border, opening a single-choice listbox.
- **Clear search:** A 44px wide custom button. The native search cancel button is hidden so only one shows.

### Navigation

- **Bar:** Sticky Chart Night bar with a `white/10` bottom border, slightly translucent from `sm` up.
- **Links:** Hoy, Todas las playas, Municipios, Colecciones and Guías, in that order. Between `sm` and `md` the brand shows only its wave mark, so the five links fit on one line. 14px medium in Sounding Blue, white on hover and focus. Hoy leads to the homepage coast strip and carries no live data itself. A language switch and a search icon that opens the explorer search close the bar.
- **Colecciones popover:** Night-blue panel (`ocean-800`) with 12px corners, a Floating panel shadow and a single list with count pills, closing on a link to `/colecciones`. It scrolls within the viewport on short screens.
- **Guías popover:** The same panel with three links and no counts: Cuándo ir, Dónde alojarse and GR-92. The entry shows the active underline on the three guide routes. Hover, keyboard and Esc behave as in the Colecciones popover.
- **Mobile:** A hamburger opens a panel under the bar with the same five items in 44px rows. Colecciones and Guías are collapsible groups, each open by default inside its section. It scrolls on its own, locks the page behind it and closes on navigation or Esc.
- **Footer:** A Night Water colophon. The brand with its wave mark and a line of counts derived from the data, and a link to all beaches, then Municipios (por orden alfabético) and Colecciones destacadas as tabular rows with count pills and Lantern Coral labels, each closing on its index link. On phones both groups collapse into exclusive native disclosures in 44px rows. It closes on a Fuentes list mapping each fact to its linked source, then, under its own hairline, the personal, ad-free line above the copyright, all at 14px.

### Beach Card Weather Pill

The signature data element. A solid `white/95` pill in the top-left of the photo, the same family and height as the flag pill, with no blur. It shows a monoline sky glyph and the temperature in semibold, then a wind glyph with speed and direction at 12px, all in tabular numerals. Glyphs are single-color Harbour Teal on `currentColor` (`WeatherGlyph`), not the multicolor forecast icons. The wind glyph drops when the occupancy pill shares the row, so both fit a 288px card. It brings recent conditions onto the photo without leaving the card.

### Coast Today

The key of the Coast Chart, not a section of its own: a block headed "Hoy en la costa" above the chart, inside the same hairlines. Pointing at or focusing a sea row recedes the other sea's dots. Two link rows, Mar Menor first, side by side from `sm` up, unboxed on sand between hairlines. Each row carries the sea name and beach count in Title and Slate Ink, then temperature and wind as ranges in tabular numerals, then flag counts as dots beside text labels. A sources line closes the strip and states how many beaches reported a flag today. Room for flag lines is reserved only from June to September, when the 112 feed publishes them. The heading is set in Inter at Label size, like the Zone Today heading, because a Headline would outrank the data. The sky glyph appears only when every reference point agrees. Only facts with data appear. If no source answers, the rows remain as links and the sources line says that the data is unavailable.

### Ask Bar

The homepage hero search, and the hero's one primary action: the links to all beaches and to collections sit under it as underlined white text links, not buttons, so the hero stays short and the coast chart section starts above the fold on a laptop. The home hero also uses 36px of vertical padding from `lg`, where other heroes use 48px. A white pill like the explorer search, with the submit button inside it in Harbour Teal. The visitor writes a wish in plain words and lands on the explorer with filters applied. The placeholder types example wishes in turn and holds still on focus, on input and under reduced motion. While the wish is read, the button shows three dots rising in turn. The explorer then quotes the wish in one Slate Ink line above the chips and invites the visitor to remove what does not fit. It never presents the reading as certain.

### Coast Chart

The municipality section comes right after the hero and is the homepage's main way in. It draws the coast as a pilot-book chart, unboxed between hairlines, two thirds wide from `lg` with the towns beside it. Each beach is a Harbour Teal dot at its real position, so the dots trace the coast with no drawn shoreline. Town names sit on the land side in Title weight with a Slate Ink count, the seas are named on the water in tracked italic caps, and a Hairline graticule carries degree labels with a 10 km scale bar in open sea. Pointing at a town or its card keeps its dots and recedes the others to Sounding Blue. When the 112 has published flags today, each dot takes its beach's flag color, with Coast Today as the legend, and beaches without a flag go gray. On reveal the dots appear west to east, like a pen stroke along the shore.

Town names are the links. The dots are a pointer-only extra, with the name on hover and the beach page on click, and stay out of the accessibility tree. That is why flag yellow below 3:1 on sand is accepted there: the counts are text, and a dot's hover label names its flag. Dots keep 4px on phones and 7px from `sm` at any chart width.

### Zone Today

The municipality page opens with "Hoy en {municipio}", the Coast Today pattern scoped to the zone sections below. One row per zone links to that zone's heading with a down arrow. Every zone keeps its row while filters change, so the chips below never move under the finger. Under filters the count reads "3 de 15", the same width as "15 playas", and a zone the filters emptied stays as a muted row with no link. Each row carries the zone name and beach count, then temperature and wind as ranges from the cards' Open-Meteo readings, then flag counts in season. Rows run one column on phones, with temperature and wind beside the zone name so every row keeps one height, two columns from `sm` and three from `lg`. A sources line states Open-Meteo with the reading time once for the page, and out of season it says when the 112 publishes flags. Single-zone municipalities get no strip. Below `lg`, a sticky zone bar lists the zones the filters leave, with their filtered counts, under the navigation bar while the zones are on screen, fading at its right edge to show that it scrolls. The beach cards keep their weather pills. The municipality facts panel follows the zones, because the town profile is not what a visitor came to choose.

### Zone Sections

A zone with six or more beaches shows its first three cards and folds the rest into a native disclosure, so the page stays short on phones and every beach opens without JavaScript. Shorter zones show whole, because a control that hides one or two cards costs more than it saves. The control is an outline pill at least 44px tall that names the count and the zone. The zone heading keeps the full count.

### Beach Conditions

White text on the beach hero scrim, under the location line: what it is like now, as sky icon and temperature, wind, waves on the open sea, and the 112 flag in season. No panel goes behind it. Only facts with data appear. Sources and data time are stated once, under the forecast. Directions are spelled out, because a bare "NO" reads as a negation. Live waves read "Oleaje hoy" and the stored value reads "Oleaje habitual". The Mar Menor shows no wave data anywhere.

### Overline

A 24px Buoy Coral bar followed by a tracked, uppercase Harbour Teal label. It sits above section headings and is the system's one recurring ornament.

### Beach Hero

Full-color photo at the detail tier with an Abyss scrim from 85% at the base to 20% at the top, or to 55% on phones, where the shorter hero puts the breadcrumb and title high on the photo. Breadcrumb, serif title, locality and tags stack bottom-left. Without a photo, it falls back to the night-water gradient.

### Explorer Filters

The sidebar opens with Para hoy as filter rows, then Acceso and Ocupación as segmented controls, then Mar, Necesidades and Municipio as filter rows. An option with no results stays, greyed out. The panel is sticky and scrolls inside its own viewport-capped box. Pages whose beaches are already scoped, such as a municipality, use filter chips instead. One line gives count and page ("35 playas · página 1 de 3"). On phones the sticky filter bar carries the count and that line stays for screen readers only.

### Explorer Map

Clusters are solid Harbour Teal circles of 44px with a white ring and a tabular white count, never the library's traffic-light defaults, and each announces its beach count. On touch screens one finger keeps scrolling the page and two fingers move the map, with a one-line hint under it.

### Empty State

A dashed Hairline container with 16px corners, a large pale icon, a serif title in Regular and a Fog description.

### Beach Facts

Información práctica sits in the main column, unboxed. "Antes de ir" holds what decides the trip and "La playa" holds what describes the place. Each fact is a Slate Ink label over a medium Ink value, under a hairline, in two columns on phones and three from `sm` up.

### Beach Forecast

A flat Shallow Water panel. "Hoy" with the day name adds what the hero does not say: high and low, sky, feels-like, wind ahead, water, UV and waves in plain words. The next six days sit in one row, hairlines instead of cells, with weekend names in Harbour Teal. It closes on the sources and the data time. AEMET and Open-Meteo merge per day, so every day carries minimum and rain. Under it, one line says when the 112 publishes flags, or, in season, that the lookup failed or that the 112 has no flag for this beach. Silence would read as "no problem".

### Beach Flag Alert

A red flag or closure goes first in the rail, above `Cómo llegar`, in a light red panel with its time, source and a link to nearby beaches. A closed beach also demotes directions to the secondary button. This is the only red surface on the page, and it never carries a neutral fact.

### Nearby Beaches

The page closes on the alternatives: compact cards with the Beach Card weather and flag pills, so a rejected beach has an answer here. No-photo cards use the intentional gradient.

### Guide Bands

The guide pages (`/cuando-ir`, `/donde-alojarse`, `/gr-92`) read as slides: full-bleed bands on Dry Sand, Wet Sand or Night Water, each with one Headline, at most one line of lead and a visual. They carry no eyebrow. What a slide does not need on screen sits in a native disclosure, a Harbour Teal text row with a chevron, so the full table, per-zone facts and sources stay in the HTML. Every page closes on a band with the next step as bordered pills and a "Fuentes" disclosure.

### Year Chart

Four small bar charts sharing one month axis: air maximum, sea temperature, rain days and beaches with lifeguard. Bars start at zero and print their value in tabular numerals. The bathing months are Harbour Teal on a Shallow Water column with bold month labels, and the rest are `ocean-300`. A month at zero keeps a 2px mark. Two columns from `lg`, one on phones with single-letter months.

### Stage Route

The GR-92 as a pill strip with one segment per stage, sized by its kilometres. Difficulty is teal depth, `ocean-200`, `ocean-500` and `ocean-800`, always with a text legend and never traffic-light hues. Below it, one entry per stage under a hairline: length in Title weight, duration, start, points in between and end, with the locality in Slate Ink. The page closes on the band "Las playas del camino", which lists the beaches at the stage points as compact rows (thumbnail, name, stage and town; one column on phones, two from `sm`, three from `lg`), then the link to all beaches and the "Fuente y avisos" disclosure.

### Stay Base Band

One zone per band, photo and text swapping sides from `lg`. The photo is the true-color cover of the zone's best-photographed beach, 3:2 with 16px corners, captioned with a link to that beach. Beside it: Headline, need tags as Body tags, the first sentence of the summary, three figures and pills to the municipality pages. Choosing a need in the chips above leaves only the matching zones on the page and lists them as anchor links.

### Motion

Motion is slow and settled. Hover and focus take 150ms to 200ms, color and opacity 200ms to 300ms, and accordions and panels 200ms to 300ms. Entrances use `cubic-bezier(0.16, 1, 0.3, 1)` over 600ms to 700ms, duotone heroes drift with a 20s zoom to 1.06, and CTA arrows nudge 4px on hover. The Ask Bar placeholder types at reading pace, the Coast Chart dots fade in west to east, the Year Chart bars rise month by month and the Stage Route strip draws from start to end. Everything that moves is disabled under `prefers-reduced-motion`.

## Do's and Don'ts

### Do:

- **Do** let photographs supply the color and keep surrounding UI in teal, sand and neutral.
- **Do** keep small secondary text at Slate Ink at 13px or Fog at 14px, so it clears 4.5:1.
- **Do** use `focus-visible` rings on every interactive element.
- **Do** show a no-photo beach with the intentional night-water gradient, so a sparse record looks considered.
- **Do** pin card CTAs with `mt-auto` so they align across a row.
- **Do** put SVG icons on `currentColor` at 20px or 24px for all functional UI.
- **Do** select cover photos with `pictureQualityScore` 3 for heroes, featured slots and collection or municipality covers. A beach's cover is `pictures[0]`, chosen by eye.
- **Do** use one card treatment per object type across the site.

### Don't:

- **Don't** make the site look like a tourism-board brochure, with slogans over stock sunsets.
- **Don't** borrow booking or listing portal patterns such as urgency cues or ad-shaped modules.
- **Don't** place a centered glass or `backdrop-blur` panel behind hero text.
- **Don't** add a shadow or card box to static content.
- **Don't** use `gray-400` for text a person needs to read. It is 2.6:1 on white.
- **Don't** use link colors on non-link text.
- **Don't** use traffic-light colors for neutral attributes.
- **Don't** use emoji as functional icons.
- **Don't** apply hover transforms to buttons.
- **Don't** reuse the same hero photo on an index and its detail pages.
