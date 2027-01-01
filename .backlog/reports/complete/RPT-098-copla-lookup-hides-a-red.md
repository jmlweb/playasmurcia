---
id: RPT-098
title: COPLA lookup hides a red flag or closure on the second segment of two San Pedro beaches
type: bug
severity: medium
status: triaged
created: 2027-01-01
triaged: 2027-01-01
task-id: TSK-225
---

## Summary

Playa de Villananitos and Playa de La Torre Derribada each have two entries in the 112 COPLA feed. The lookup reads only the first one, so a red flag or a closure on the second segment is never shown. The rule that the most severe current segment wins does not reach them.

## Evidence (main @ 1dcd013)

- `src/lib/beach-status-112.ts:212-215`: `findCoplaEntry` returns the first entry whose name contains the site name, or is contained in it, before it looks at segments.
- The feed calls the first segment `VILLANANITOS`, with no numeral. "playa de villananitos" contains it, so the direct rule matches and `VILLANANITOS II (MOLINO)` is never ranked. `TORRE DERRIBADA` and `TORRE DERRIBADA II (COTO)` behave the same way.
- Beaches whose segments are all numbered (`PONIENTE I`, `PONIENTE II`) have no direct match, so the severity rule works for them.
- The JSDoc of `findCoplaEntry` says "a closure or red flag on any segment is never hidden". `docs/business-rules.md:163-164` documents both "first match wins" and "the most severe flag wins", and the two collide here.

TSK-205 (RPT-088) fixed the ranking between segments. It did not change the direct rule that runs before it.

## Reproduction

Save as `probe-tmp.ts` in the repo root, run `NODE_ENV=test pnpm exec tsx probe-tmp.ts`, then delete it:

```ts
import { getBatchBeachFlags } from './src/lib/beach-status-112'
const today = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid' }).format(new Date())
const entry = (playa: string, bandera: string) =>
  `<banderas><dia>${today}</dia><hora>12:00</hora><municipio>SAN PEDRO DEL PINATAR</municipio><playa>${playa}</playa><bandera>${bandera}</bandera><estadoMar>MALO</estadoMar></banderas>`
globalThis.fetch = (async () =>
  new Response(
    entry('VILLANANITOS', 'VERDE') + entry('VILLANANITOS II (MOLINO)', 'ROJA') +
    entry('TORRE DERRIBADA', 'VERDE') + entry('TORRE DERRIBADA II (COTO)', 'PLAYA CERRADA'),
  )) as typeof fetch
const municipalityName = 'San Pedro del Pinatar'
console.log(await getBatchBeachFlags([
  { code: '681', name: 'Playa de Villananitos', municipalityName },
  { code: '546', name: 'Playa de La Torre Derribada', municipalityName },
]))
```

Observed (2027-01-01):

```
Map(2) { '681' => 'VERDE', '546' => 'VERDE' }
```

Expected: `681 => 'ROJA'`, `546 => 'PLAYA CERRADA'`.

## Limits of the evidence

The flags above are made up; the names are real. In the live feed fetched on 2027-01-01 both second segments exist, with `SIN BANDERA` and an empty date, so they carried no flag in that snapshot. The defect shows up once 112 publishes a flag for one of them.

Comparing every site beach with that feed, these two are the only ones where the direct match hides a segment with the same bare name. `BARCO PERDIDO III (ZEUS)` also goes unread, but two site beaches could claim it (`ENTREMARES` and `SIRENAS` match them directly), so it is left out of this report.
