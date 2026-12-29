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

<!-- impeccable:design-map -->

Name: Playas de Murcia
Colors: primary: harbour-teal #14637e; secondary: buoy-coral #f0806e; neutral: dry-sand #fefcf8; signal: flag-green #00bc7d; primary: channel-teal #1a7d9e; primary: duotone-teal #2e9aba (+18 more in the sidecar)
Fonts: DM Serif Display (display, headline); Inter (title, body, caption, meta, chart-label, chart-axis, label)
Type sizes: display 3.75rem, headline 2.25rem, title 1.125rem, body 1rem, caption 0.875rem, meta 0.8125rem, chart-label 0.6875rem, chart-axis 0.625rem, label 0.75rem
Spacing: xs 6px, sm 8px, md 12px, lg 16px, xl 24px, 2xl 48px, section 64px, section-lg 80px
Radius: sm 4px, lg 8px, xl 12px, 2xl 16px, full 9999px
North Star: "The Harbour Pilot Book"
Rules:

- The Signal Is Not a Fact Rule. Red and traffic-light hues mark danger, closures and live flags only.
- The Single Buoy Rule. Coral is a marker, not a surface.
- The Coastal Hues Rule. Thematic variation stays inside `ocean`, `sand`, `coral`, `teal`, `cyan`, `sky` and `amber`.
- The One Weight Rule. DM Serif Display ships Regular 400 only.
- The Stable Object Rule. The same object keeps the same typeface everywhere.
- The True Color Rule. A specific beach appears in real color.
- The No Panel Rule. Hero text sits on the photo with a bottom scrim.
- The Lift Means Clickable Rule. If nothing happens when you press it, it does not get a shadow.
  Elevation:
- Resting card: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)
- Raised card: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)
- Floating panel: 0 25px 50px -12px rgb(0 0 0 / 0.25)
  Don't:
- Don't make the site look like a tourism-board brochure, with slogans over stock sunsets.
- Don't borrow booking or listing portal patterns such as urgency cues or ad-shaped modules.
- Don't use `gray-400` for text a person needs to read.
- Don't use link colors on non-link text.
- Don't use emoji as functional icons.
- Don't reuse the same hero photo on an index and its detail pages.
  Do:
- Do let photographs supply the color and keep surrounding UI in teal, sand and neutral.
- Do keep small secondary text at Slate Ink at 13px or Fog at 14px, so it clears 4.5:1.
- Do use `focus-visible` rings on every interactive element.
- Do pin card CTAs with `mt-auto` so they align across a row.
- (+3 more)
  Components (30): Buttons, Chips, Navigation, Coast Today, Ask Bar, Coast Chart, Zone Today, Zone Sections, Beach Hero, Beach Conditions, Overline, Explorer Filters, Explorer Map, Empty State, Beach Facts, Beach Forecast, Beach Flag Alert, Nearby Beaches, Guide Bands, Year Chart, Stage Route, Stay Base Band, Motion, Primary Button, Back Link Button (+5 more in DESIGN.md)
  Full: .impeccable/design-full.md (read a section when you need its detail)
