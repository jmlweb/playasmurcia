---
id: RPT-089
title: Null marine sea temperature becomes 0 °C and blocks the AEMET fallback
type: bug
severity: low
status: triaged
created: 2026-12-14
triaged: 2026-12-14
task-id: TSK-206
---

## Summary

`mapMarineCurrent` in `src/lib/open-meteo.ts:481` returns `currentTemp: Math.round(current.sea_surface_temperature)` with no null/finite check, while the wave fields of the same response go through `roundMetres`, which rejects null. The `MarineResponse` type (`src/lib/open-meteo.ts:444`) declares `sea_surface_temperature: number`, but Open-Meteo sends `null` for cells without model data. `Math.round(null)` is `0`.

`fetchBeachForecast` (`src/lib/beach-forecast.ts:118`) then uses `marine?.currentTemp ?? aemetDays.at(0)?.waterTemp`; `0` is not nullish, so the AEMET `tAgua` fallback documented in `docs/business-rules.md:149` ("Marine value preferred, AEMET `tAgua` for today is the fallback") never runs and the page shows 0 °C water.

Scope: the live marine API currently returns a value for all 193 beach coordinates, so this is missing validation at an external-data boundary rather than an active production bug.

## Reproduction

Save as `/tmp/sst-null.mts` and run `pnpm exec tsx /tmp/sst-null.mts` from the repo root (adjust the import path):

```ts
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Madrid' })
const ymd = Number(today.replaceAll('-', ''))
process.env.AEMET_API_KEY = 'k'
globalThis.fetch = (async (input: RequestInfo | URL) => {
  const url = String(input)
  if (url.includes('marine-api')) {
    return Response.json({ current: { time: `${today}T12:00`, sea_surface_temperature: null, wave_height: null } })
  }
  if (url.includes('api.open-meteo.com')) {
    return Response.json({ daily: { time: [today], weather_code: [0], temperature_2m_max: [20], temperature_2m_min: [10], wind_speed_10m_max: [10], wind_direction_10m_dominant: [90], uv_index_max: [3], precipitation_probability_max: [0] } })
  }
  if (url.includes('/prediccion/especifica/playa/')) return Response.json({ estado: 200, datos: 'https://aemet.test/datos' })
  if (url.startsWith('https://aemet.test/')) {
    return Response.json([{ elaborado: 'x', prediccion: { dia: [{ fecha: ymd, tAgua: { valor1: 17 }, tMaxima: { valor1: 20 } }] } }])
  }
  throw new Error('unexpected ' + url)
}) as typeof fetch
const { fetchBeachForecast } = await import('<repo>/src/lib/beach-forecast.ts')
const f = await fetchBeachForecast({ coordinates: [37.4, -1.5], aemetId: '3000301', sea: 0 })
console.log({ source: f?.source, waterTemp: f?.waterTemp })
```

Observed (2026-12-14): `{ source: 'aemet+open-meteo', waterTemp: 0 }`

Expected: `waterTemp: 17` (AEMET fallback).
