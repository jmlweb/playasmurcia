---
id: TSK-221
title: Fix: null Open-Meteo forecast values show as 0
status: pending
priority: P3
tags: [bug, weather]
created: 2026-12-28
source: manual
depends-on: []
---

# Fix: null Open-Meteo forecast values show as 0

## Description

### Summary

If Open-Meteo returns `null` for a forecast value, the site can show it as 0: 0 °C, 0 km/h wind or UV 0. `Math.round(null)` is 0, so the missing reading passes for real data.

### Evidence (main @ e9f98a3)

- `src/lib/open-meteo.ts:221-240`, `fetchOpenMeteoForecast`: the guard drops a day only when a value is `=== undefined`. A `null` passes it and reaches `Math.round` or `degreesToDirection`.
- The `data.current` block just below has no guard: `temperature_2m`, `apparent_temperature`, `wind_speed_10m`, `wind_direction_10m` and `uv_index` have the same problem.
- `OpenMeteoResponse` types every value as `number`, so TypeScript does not report it.
- The marine code in the same file already handles `null` (`roundMetres`, and the sea temperature check fixed in TSK-206).

Found by reading the code in the review of `ed0b693..e9f98a3`. A `null` from the live forecast endpoint has not been observed. The bug is older than those commits, which only fixed series shorter than the dates.

### Suggested fix

Compare with `== null` and type the series as `(number | null)[]`. For `current`, decide whether one missing value drops the whole block or only that field.

`precipitation_probability_max` also falls back to 0 through `?? 0`, for both `null` and missing values. That is explicit in the code; decide whether to keep it.

## Acceptance Criteria

- [ ] A forecast day with a null temperature, wind speed, wind direction or UV value is dropped, as a day with a missing value already is
- [ ] A null value in the current block is never shown as 0
- [ ] The daily and current fields in OpenMeteoResponse are typed as nullable
- [ ] Unit tests in src/lib/open-meteo.test.ts cover null in the daily series and in the current block, and fail before the fix

## Notes

## Learnings

## Progress Log

- [2026-12-28] Created