---
id: RPT-086
title: Marine-weather server function calls Open-Meteo without a timeout
type: bug
severity: low
status: triaged
created: 2026-12-08
triaged: 2026-12-08
task-id: TSK-203
---

## Summary

`fetchMarineWeatherFn` in `src/features/beaches/use-beach-waves.ts:6-17` (used by the beach page hero through `useBeachWaveHeight`, `src/features/beaches/beach-conditions.tsx:29`) returns `fetchMarineWeather(...target.coordinates)` directly. `fetchMarineWeather` (`src/lib/open-meteo.ts:491-529`) calls `fetch(`${MARINE_BASE_URL}?${params}`)` at `src/lib/open-meteo.ts:515` with no signal and no timeout.

The project already documents that these upstream clients are unbounded and that callers must wrap them: `src/lib/beach-forecast.ts:28` says "The upstream clients have no timeout, and a hung one would stall the caller", and `fetchBeachForecast` wraps the same `fetchMarineWeather` in `withTimeout` (`src/lib/beach-forecast.ts:91`). `use-beach-status.ts:38` wraps its upstream the same way, and the COPLA fetch got a timeout in TSK-201. The wave server function is the only caller of an Open-Meteo client that skips the wrapper.

## Observed

```
$ rg -n "fetchMarineWeather\(" src -g '!*.test.*'
src/lib/beach-forecast.ts:91:    withTimeout(fetchMarineWeather(latitude, longitude)).catch(() => null),
src/features/beaches/use-beach-waves.ts:16:    return fetchMarineWeather(...target.coordinates)
```

## Impact

When `marine-api.open-meteo.com` accepts the connection but stalls, every beach-page view with open-sea waves holds a worker request open until the platform kills the subrequest. The hero shows no wave height for that whole time. The `catch` in `fetchMarineWeather` never runs, so no `null` is cached and every new visitor opens another hung request.

## Suggested fix

Wrap the call in the existing helper: `return withTimeout(fetchMarineWeather(...target.coordinates)).catch(() => null)`, importing `withTimeout` from `@/lib/beach-forecast` the way `use-beach-status.ts:34-38` does. Add a unit test with a never-resolving `fetchMarineWeather` mock and fake timers (see LRN-060).
