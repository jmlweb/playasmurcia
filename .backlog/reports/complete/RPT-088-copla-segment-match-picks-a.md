---
id: RPT-088
title: COPLA segment match picks a stale closure over a fresh red flag
type: bug
severity: high
status: triaged
created: 2026-12-14
triaged: 2026-12-14
task-id: TSK-205
---

## Summary

When a beach maps to several COPLA feed segments (e.g. `PONIENTE I` / `PONIENTE II`), `mostSevereEntry` (`src/lib/beach-status-112.ts:179-186`) ranks them by flag severity only and ignores `dia`. `findCoplaEntry` (`src/lib/beach-status-112.ts:208-211`) returns that single entry and the staleness check runs afterwards:

- `getBatchBeachFlags` (`src/lib/beach-status-112.ts:357`) drops the stale entry, so the listing card shows no flag at all.
- `getBeachStatus` (`src/lib/beach-status-112.ts:328`) returns the old closure with `isOffSeason: true`, so the detail page shows the off-season note while a red flag is up on the other segment.

This contradicts the JSDoc at `src/lib/beach-status-112.ts:188-193` ("a closure or red flag on any segment is never hidden") and `docs/business-rules.md:159` (stale entries are hidden; a fresh one should be shown). `getTodayBeachFlags` (around line 393) already filters by date before matching, which is the intended order.

Distinct from RPT-087 / TSK-204: that one is about `isDataStale` misjudging unparseable or future dates; here the dates parse fine but a stale segment is chosen over a fresh one before staleness is checked.

Real-world trigger: sibling segments in the live feed carry different dates (e.g. COLON I 31/08 vs COLON II 14/09, PEDRUCHO I 20/09 vs PEDRUCHO II 31/08).

## Reproduction

Save as `/tmp/stale-segment.mts` and run `pnpm exec tsx /tmp/stale-segment.mts` from the repo root (adjust the import path):

```ts
const fmt = (d: Date) => d.toLocaleDateString('en-GB', { timeZone: 'Europe/Madrid' })
const today = fmt(new Date())
const old = fmt(new Date(Date.now() - 10 * 86400e3))
const entry = (playa: string, dia: string, bandera: string) =>
  `<banderas><id>1</id><dia>${dia}</dia><hora>12:00</hora><municipio>AGUILAS</municipio><playa>${playa}</playa><bandera>${bandera}</bandera><estadoMar>MALO</estadoMar></banderas>`
const xml = `<banderasplayas>${entry('PONIENTE I', old, 'PLAYA CERRADA')}${entry('PONIENTE II', today, 'ROJA')}</banderasplayas>`
globalThis.fetch = (async () => new Response(xml)) as typeof fetch
const m = await import('<repo>/src/lib/beach-status-112.ts')
const beach = { code: 'x', name: 'Playa de Poniente', municipalityName: 'Águilas' }
console.log('getBatchBeachFlags:', await m.getBatchBeachFlags([beach]))
console.log('getBeachStatus:', await m.getBeachStatus(beach.name, beach.municipalityName))
```

Observed (2026-12-14):

```
getBatchBeachFlags: Map(0) {}
getBeachStatus: { flag: 'PLAYA CERRADA', seaState: 'MALO', date: '04/12/2026', time: '12:00', isOffSeason: true }
```

Expected: `Map { 'x' => 'ROJA' }` and `getBeachStatus` returning `flag: 'ROJA'`, `date: '14/12/2026'`, `isOffSeason: false`.

## Why high

The site exists to show beach safety status; this hides a live red flag or closure behind an old entry on ordinary feed data.
