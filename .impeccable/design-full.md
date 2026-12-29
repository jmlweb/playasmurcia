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

This is a reference, not a brochure. It rejects tourism-board gloss with slogans over stock sunsets and the ad-shaped urgency of booking and listing portals.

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
- **Chart Night** (`nav`): The navigation bar.
- **Sounding Blue** (`ocean-200`): Resting text on dark chrome and `::selection` background.
- **Shallow Water** (`ocean-50`): Tinted panels and hover fill on bordered pill links.

### Secondary

- **Buoy Coral** (`coral-400`): The short overline bar before data-block headings. Nothing larger.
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

**Display Font:** DM Serif Display. **Body Font:** Inter. A high-contrast serif gives each page the voice of a printed guide, and a neutral grotesque keeps all data legible at small sizes.

### Hierarchy

- **Display** (400, 2.25rem mobile to 3.75rem at `lg`, line-height 1): The homepage `h1` only. Index pages stop at 3rem and detail pages at 2.25rem to 3rem.
- **Headline** (400, 1.875rem to 2.25rem): Section `h2`.
- **Title** (600, 1.125rem): All card titles and sidebar sub-headings set in Inter.
- **Body** (400, 1rem to 1.125rem, line-height 1.5): Descriptions and practical notes.
- **Caption** (400 to 500, 0.875rem): Metadata, filters and buttons.
- **Meta** (400, 0.8125rem): Secondary facts and source lines, in Slate Ink or darker.
- **Chart label** (400 to 500, 0.6875rem) and **Chart axis** (400, 0.625rem): Axis, scale, month and bar-value labels inside charts, plus the sea names of the Coast Chart on phones. Nothing else goes below 0.75rem.
- **Label** (600, 0.75rem to 0.875rem, 0.05em to 0.2em tracking, uppercase): Data-block headings and field labels.

### Named Rules

**The One Weight Rule.** DM Serif Display ships Regular 400 only. Never apply a bold or semibold utility to it, because the browser synthesizes the weight.

**The Stable Object Rule.** The same object keeps the same typeface everywhere. Serif stops at `h1` and `h2`, and a card title is always Inter. The Coast Today and Zone Today headings are the only exceptions.

## Layout

Content sits in a centered 1280px container (`max-w-7xl`) on full-bleed backgrounds. Sections stack on a 64px to 80px rhythm. Static blocks inside a page use 48px, separated by hairlines. Layouts are mobile-first.

- Long card lists become compact rows on phones, so an index does not fill several screens. Collection descriptions stay at 60 characters or fewer, so a card never cuts them.
- The beach page puts today's decision (directions, warnings, forecast, flag) in a side rail that comes first on phones.
- Heroes have four height tiers: homepage, beach detail, photo listing, and a compact gradient for pages with no photo. The homepage hero stays short so the coast chart section starts above the fold on a laptop.
- Hero text anchors bottom-left. The first content starts at the same distance below the hero on every route: 32px, and 48px from `sm` up. A hero subtitle stays at one line on desktop and about two on phones.
- A duotone hero multiplies the grayscale photo by `ocean-400` under a bottom-weighted Abyss gradient, so white text passes contrast on any photo. Photos that end up too dark take the `soft` or the brighter `lifted` tone.

### Named Rules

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

The whole set is smooth as beach pebbles: rounded, tactile and quiet. Controls change color rather than move. This section holds the rules and reasons that the code does not show. Read the component for its contents, order and breakpoints.

### Buttons

- **Primary:** Full pill, Harbour Teal with white text at 14px semibold. There is one filled button style: no larger or lighter variant, and no shadow.
- **Secondary:** A bordered pill with `ocean-200` border and Harbour Teal text that fills with Shallow Water on hover.
- **Hover / Focus:** Color shift with no transform. Focus uses a 2px ring in `ocean-500` with 2px offset.

### Chips

- **Filter chip:** White with a Hairline border and Storm Ink text. It selects to solid Harbour Teal with white text.
- **Segmented control:** One outlined pill split by hairlines, for ordered options.
- **Filter row:** Full-width row split by hairlines, for unordered options. The count appears on hover or keyboard focus, and stays visible on touch screens, where hover does not exist.
- **Photo pill:** `white/95` with Ink text at 12px, maximum two per card and never wrapping. Other tags go in the card body as outline chips.

### Cards / Containers

- **Surface:** Chart White, 16px corners, resting shadow with a faint ring. For clickable items only.
- **Hover:** A 4px lift with raised shadow, `ocean-200` ring, photo scale to 1.05 and a Harbour Teal title, slowly (500ms). Compact rows do not lift.
- **No photo:** An intentional Deep Channel to Night Water gradient with a quiet icon, never a gray box.
- **Collections and seas** share one treatment, and no two cards share a cover.
- **Homepage lead card:** The scrim belongs to the text block, so it reaches the white label at any card height and leaves the rest of the photo clear. The "Imprescindible" label disappears on a red flag or closure.

### Inputs / Fields

Search is a white pill with a raised shadow, built to sit on heroes. The native cancel button is hidden so only the custom one, 44px wide, shows.

### Navigation

- Sticky Chart Night bar, Sounding Blue links, white on hover, focus and the current section. Between `sm` and 52rem the brand shows only its wave mark, so the links fit on one line.
- Popovers are Hull Teal panels with a Floating panel shadow. Menu rows are 44px on phones.
- The footer is a Night Water colophon, not a sitemap: counts come from the data, and each source names the fact it supplies.

### Beach Card Weather Pill

The signature data element: recent conditions on the photo without leaving the card. A solid `white/95` pill, the same family and height as the flag pill, with no blur. Glyphs are single-color Harbour Teal, not the multicolor forecast icons. The wind glyph drops when the occupancy pill shares the row, so both fit a 288px card.

### Coast Today

The key of the Coast Chart, not a section of its own. It is unboxed, inside the chart's hairlines. Its heading is Inter at Label size, because a Headline would outrank the data. The sky glyph appears only when every reference point agrees. Only facts with data appear, and if no source answers, the sources line says so. Room for flag lines is reserved only in the months when the 112 publishes flags.

### Ask Bar

The homepage hero's one primary action. Other links in that hero are underlined text, not buttons. The visitor writes a wish in plain words and lands on the explorer with filters applied. The explorer quotes the wish and invites the visitor to remove what does not fit: it never presents the reading as certain. The typed placeholder holds still on focus, on input and under reduced motion.

### Coast Chart

The homepage's main way in, drawn as a pilot-book chart: unboxed, one Harbour Teal dot per beach at its real position, so the dots trace the coast with no drawn shoreline. In season each dot takes its beach's flag color, with Coast Today as the legend.

Town names are the links. The dots are a pointer-only extra and stay out of the accessibility tree. That is why flag yellow below 3:1 on sand is accepted there: the counts are text, and a dot's hover label names its flag.

### Zone Today

The Coast Today pattern scoped to the zones of a municipality. Every zone keeps its row while filters change, so the chips below never move under the finger. A zone the filters emptied stays as a muted row with no link. Single-zone municipalities get no strip. The municipality facts panel follows the zones, because the town profile is not what a visitor came to choose.

### Zone Sections

A zone with six or more beaches folds all but three cards into a native disclosure, so the page stays short on phones and every beach opens without JavaScript. Shorter zones show whole, because a control that hides one or two cards costs more than it saves. The heading keeps the full count.

### Beach Hero

Full-color photo with an Abyss scrim that is stronger at the top on phones, where the shorter hero puts the breadcrumb and title high on the photo. Without a photo, it falls back to the compact gradient.

### Beach Conditions

White text on the beach hero scrim: what it is like now. Only facts with data appear, and sources are stated once, under the forecast. Directions are spelled out, because a bare "NO" reads as a negation. Live waves read "Oleaje hoy" and the stored value reads "Oleaje habitual". The Mar Menor shows no wave data anywhere.

### Overline

A 24px Buoy Coral bar followed by a tracked, uppercase Harbour Teal label. It is the heading of a data block ("Hoy en Cartagena"), never a label above another heading. It is the system's one recurring ornament.

### Explorer Filters

What decides today comes first ("Para hoy"). An option with no results stays, greyed out. Pages whose beaches are already scoped, such as a municipality, use filter chips instead of the panel.

### Explorer Map

Clusters are solid Harbour Teal circles with a white count, never the library's traffic-light defaults, and each announces its beach count. On touch screens one finger keeps scrolling the page and two fingers move the map.

### Empty State

A dashed Hairline container with a large pale icon, a serif title in Regular and a Fog description.

### Beach Facts

Unboxed. "Antes de ir" holds what decides the trip and "La playa" holds what describes the place. Each fact is a Slate Ink label over a medium Ink value.

### Beach Forecast

A flat Shallow Water panel that adds what the hero does not say. A line under it says when the 112 publishes flags, that the lookup failed, or that this beach has no flag. Silence would read as "no problem".

### Beach Flag Alert

A red flag or closure goes first in the rail, in a light red panel with its source and a link to nearby beaches. A closed beach also demotes directions to the secondary button. This is the only red surface on the page, and it never carries a neutral fact.

### Nearby Beaches

The page closes on the alternatives, with live weather and flag pills, so a rejected beach has an answer here.

### Guide Bands

The guide pages read as slides: full-bleed bands on Dry Sand, Wet Sand or Night Water, each with one Headline, at most one line of lead and a visual. They carry no eyebrow. What a slide does not need on screen sits in a native disclosure, so the full table and sources stay in the HTML.

### Year Chart

Bars start at zero and print their value. The bathing months are Harbour Teal on a Shallow Water column, and the rest are `ocean-300`. A month at zero keeps a 2px mark.

### Stage Route

The GR-92 as a strip with one segment per stage, sized by its kilometres. Difficulty is teal depth, `ocean-200`, `ocean-500` and `ocean-800`, always with a text legend and never traffic-light hues.

### Stay Base Band

One zone per band, led by the true-color cover of its best-photographed beach, captioned with a link to that beach.

### Motion

Motion is slow and settled. Hover and focus take 150ms to 200ms, and color, accordions and panels 200ms to 300ms. Entrances use `cubic-bezier(0.16, 1, 0.3, 1)` over 600ms to 700ms. Charts draw in reading order: west to east, month by month, start to end. Everything that moves is disabled under `prefers-reduced-motion`.

## Do's and Don'ts

### Do:

- **Do** let photographs supply the color and keep surrounding UI in teal, sand and neutral.
- **Do** keep small secondary text at Slate Ink at 13px or Fog at 14px, so it clears 4.5:1.
- **Do** use `focus-visible` rings on every interactive element.
- **Do** pin card CTAs with `mt-auto` so they align across a row.
- **Do** put SVG icons on `currentColor` at 20px or 24px for all functional UI.
- **Do** select cover photos with `pictureQualityScore` 3 for heroes, featured slots and collection or municipality covers. A beach's cover is `pictures[0]`, chosen by eye.
- **Do** use one card treatment per object type across the site.

### Don't:

- **Don't** make the site look like a tourism-board brochure, with slogans over stock sunsets.
- **Don't** borrow booking or listing portal patterns such as urgency cues or ad-shaped modules.
- **Don't** use `gray-400` for text a person needs to read. It is 2.6:1 on white.
- **Don't** use link colors on non-link text.
- **Don't** use emoji as functional icons.
- **Don't** reuse the same hero photo on an index and its detail pages.
