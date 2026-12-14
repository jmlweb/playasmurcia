---
id: TSK-206
title: Fix: Null marine sea temperature becomes 0 °C and blocks the AEMET fallback
status: pending
priority: P4
tags: []
created: 2026-12-14
source: report/RPT-089
depends-on: []
---

# Fix: Null marine sea temperature becomes 0 °C and blocks the AEMET fallback

## Description

Source: `.backlog/reports/complete/RPT-089-null-marine-sea-temperature-becomes.md`

`mapMarineCurrent` (`src/lib/open-meteo.ts:481`) rounds a null `sea_surface_temperature` to 0, which blocks the AEMET `tAgua` fallback in `fetchBeachForecast` (`src/lib/beach-forecast.ts:118`). Validate the value like the wave fields and leave `currentTemp` undefined when it is missing. See the report for the reproduction.

## Acceptance Criteria

- [ ] MarineResponse in src/lib/open-meteo.ts types sea_surface_temperature as nullable
- [ ] mapMarineCurrent leaves currentTemp undefined when sea_surface_temperature is null or not finite
- [ ] fetchBeachForecast falls back to AEMET tAgua when the marine temperature is null (regression test)
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2026-12-14] Created