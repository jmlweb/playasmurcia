---
id: TSK-223
title: Fix: Sunset collection lists 8 beaches that do not face the sunset
status: pending
priority: P3
tags: [bug, collections, data]
created: 2026-12-29
source: report/RPT-096
depends-on: []
---

# Fix: Sunset collection lists 8 beaches that do not face the sunset

## Description

### Scope

Seven of the eight beaches are on the open sea, where `docs/business-rules.md` treats `shoreBearing` as reliable. Only 526 (Playa Dársena Dos Mares, bearing 210) is on the Mar Menor: check on a map which way it faces before it leaves the collection. A changed bearing also needs the production migration described in `docs/development.md`.

The cover and hero photo of this collection are picked from its members (`src/lib/collection-covers.ts`), so look at `/colecciones` and the collection page after the change.

Source report: `.backlog/reports/complete/RPT-096-sunset-collection-lists-8-beaches.md`

### Summary

The "Mejores atardeceres" collection says its beaches face west "con el sol poniéndose en el mar". 8 of its 36 beaches fail the project's own rule for that claim. They get in through `orientation`, not through the derived `puesta-sol` tag.

### Evidence (main @ 6362fae)

- `src/lib/collections.ts:268-275`: the filter accepts the `puesta-sol` tag, or `orientation` equal to `west` or `southwest`.
- `src/lib/collections.ts:258` and `:264`: the description promises that the sun sets over the sea, in both languages.
- `docs/business-rules.md`, "Sunset Tag and Sun Times": the tag is derived from `shoreBearing`, and only bearings within 65° of the summer sunset (295°) qualify. Beyond that "the shoreline or a headland sits between the visitor and the setting sun".
- The `orientation` branch dates from TSK-014, before TSK-139 made the tag factual.

### Reproduction

Run from the repo root:

```sh
node -e '
const beaches = require("./data/beaches.json"), tags = require("./data/tags.json")
const sunset = tags.findIndex((t) => t.id === "puesta-sol")
const inCollection = beaches.filter((b) => b.tags.includes(sunset) || ["west", "southwest"].includes(b.orientation))
const untagged = inCollection.filter((b) => !b.tags.includes(sunset))
console.log(inCollection.length, untagged.length)
untagged.forEach((b) => console.log(b.code, b.name, b.orientation, b.shoreBearing))'
```

Observed (2026-12-29): `36 8`, then:

| Code | Beach | orientation | shoreBearing | Degrees from 295° (limit 65) |
| --- | --- | --- | --- | --- |
| 512 | Cala Cortina | southwest | 209 | 86 |
| 526 | Playa Dársena Dos Mares | west | 210 | 85 |
| 675 | Playa de El Castellar | southwest | 205 | 90 |
| 653 | Playa de La Raja | southwest | 206 | 89 |
| 644 | Playa de Piedra Mala | southwest | 217 | 78 |
| 695 | Playa del Lastre | southwest | 226 | 69 |
| 524 | Playa La Calera | southwest | 203 | 92 |
| 583 | Playa Morena | southwest | 228 | 67 |

All eight are listed on https://www.playasmurcia.com/colecciones/mejores-atardeceres (pages 1 to 3, checked 2026-12-29).

Expected: the collection lists the 28 beaches with the `puesta-sol` tag.

### Note for the fix

`docs/business-rules.md` calls `shoreBearing` unreliable on the Mar Menor. Check any of the eight that lie on the lagoon before dropping them: if one does face the sunset, correct its `shoreBearing` and run `scripts/derive-sunset-tag.ts`, so that the tag stays the only source.

## Acceptance Criteria

- [ ] The mejores-atardeceres collection contains exactly the beaches with the puesta-sol tag
- [ ] The direction of beach 526 is checked on a map, and its shoreBearing and tag are corrected if it does face the sunset
- [ ] A test in src/lib/collections.test.ts fails when a beach with a southwest orientation and no puesta-sol tag enters the collection
- [ ] docs/business-rules.md says the collection depends on the puesta-sol tag alone
- [ ] pnpm build, pnpm test, pnpm check and node scripts/validate-beaches.js pass

## Notes

## Learnings

## Progress Log

- [2026-12-29] Created