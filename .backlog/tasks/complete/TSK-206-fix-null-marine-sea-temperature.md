---
id: TSK-206
title: Fix: Null marine sea temperature becomes 0 °C and blocks the AEMET fallback
status: complete
priority: P4
tags: []
created: 2026-12-14
source: report/RPT-089
depends-on: []
completed: 2026-12-16
started: 2026-12-16
---

# Fix: Null marine sea temperature becomes 0 °C and blocks the AEMET fallback

## Description

Source: `.backlog/reports/complete/RPT-089-null-marine-sea-temperature-becomes.md`

`mapMarineCurrent` (`src/lib/open-meteo.ts:481`) rounds a null `sea_surface_temperature` to 0, which blocks the AEMET `tAgua` fallback in `fetchBeachForecast` (`src/lib/beach-forecast.ts:118`). Validate the value like the wave fields and leave `currentTemp` undefined when it is missing. See the report for the reproduction.

## Acceptance Criteria

- [x] MarineResponse in src/lib/open-meteo.ts types sea_surface_temperature as nullable — evidence: src/lib/open-meteo.ts MarineResponse.current.sea_surface_temperature typed number | null, optional; tsc --noEmit → exit 0 (2026-12-16)
- [x] mapMarineCurrent leaves currentTemp undefined when sea_surface_temperature is null or not finite — evidence: vitest run src/lib/open-meteo.test.ts: leaves currentTemp undefined when the sea temperature is null / not finite / missing → pass (2026-12-16)
- [x] fetchBeachForecast falls back to AEMET tAgua when the marine temperature is null (regression test) — evidence: src/lib/beach-forecast.test.ts: falls back to AEMET tAgua when the marine temperature is null → pass (fails without the fix) (2026-12-16)
- [x] pnpm build, pnpm test and pnpm check pass — evidence: pnpm build → exit 0; pnpm test → 833 passed, exit 0; pnpm check → exit 0 (2026-12-16)

## Notes

## Learnings

## Progress Log

- [2026-12-14] Created
- [2026-12-16] mapMarineCurrent validates sea_surface_temperature like the wave fields; MarineWeather.currentTemp is now optional. docs/business-rules.md updated.
- [2026-12-16] Completed