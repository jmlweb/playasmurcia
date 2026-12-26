---
id: RPT-094
title: WebMCP get_beach_weather answers in Spanish on English pages
type: bug
severity: low
status: triaged
created: 2026-12-26
triaged: 2026-12-26
task-id: TSK-219
---

## Summary

On English pages the `get_beach_weather` WebMCP tool returns Spanish sky and wave text, Spanish compass abbreviations and Spanish wave levels. `search_beaches` and `get_beach` receive the page language and answer in it; this tool never receives it.

## Evidence

- `src/features/webmcp/use-webmcp.ts:28-31`: `searchBeachesFn` and `getBeachFn` get `{ ...input, locale }`; `getBeachWeatherFn` gets `input` only.
- `src/features/webmcp/webmcp-server.ts:130-131`: the validator is `parseSlugInput` alone, so a locale would be dropped anyway. The handler returns the forecast text as cached, plus the raw `getWaveLevel` key.
- `docs/architecture.md:180`: weather text is cached in Spanish and `src/lib/weather-text.ts` translates it at display time. The widget (`src/features/beaches/weather-widget.tsx:125-201`) and the page markdown (`src/lib/beach-conditions-markdown.ts:139-181`) do that; this tool does not.
- TSK-215 ticks "Ask and WebMCP work in English", and nothing there records this tool as an exception.

Most visible trap: `SO` (suroeste) is not an English abbreviation; the English form is `SW`.

## Reproduction (2026-12-26, main @ 59e5c97)

Save as a scratch `.mts` file in the repo root and run it with `pnpm exec tsx`. It calls the same functions as the server function:

```ts
import { parseSlugInput } from './src/features/webmcp/tool-input'
import { fetchBeachForecast } from './src/lib/beach-forecast'
import { getWaveLevel } from './src/lib/wave-level'
console.log(JSON.stringify(parseSlugInput({ slug: 'cala-cortina', locale: 'en' })))
const f = await fetchBeachForecast({ coordinates: [37.58, -0.97], sea: 0 })
console.log(f?.current?.skyDescription, f?.current?.windDirection, f?.waves, getWaveLevel(f?.waves?.height ?? 0))
```

Observed (live Open-Meteo data):

- Validated input: `{"slug":"cala-cortina"}` (the locale is gone)
- Sky `Despejado`, wind `SO`, forecast days `Despejado`, `Niebla`, `Cubierto`, waves `{"height":0.4,"direction":"SO"}`, wave level `bajo`

Expected on an English page: `Clear`, `SW`, `Fog`, `Overcast`, `low`.

The tool was not exercised through a browser that exposes `document.modelContext`.
