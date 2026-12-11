---
id: RPT-087
title: COPLA staleness check treats unparseable or future dia values as fresh
type: bug
severity: low
status: triaged
created: 2026-12-11
triaged: 2026-12-11
task-id: TSK-204
---

## Summary

`isDataStale` in `src/lib/beach-status-112.ts:228-242` decides whether a 112 COPLA feed entry is current. It splits `dia` on `/`, builds a `Date` from the three parts and returns `diffDays > STALE_DAYS`. Two inputs from the external feed slip through as "fresh":

- A three-part value whose parts are not numbers (e.g. `aa/bb/cccc`): `parseInt` gives `NaN`, so `diffDays` is `NaN` and `NaN > 2` is `false`.
- A future date (e.g. a year typo `01/08/2062`): `diffDays` is negative, so it is never `> 2`.

Values with fewer or more than three parts (including an empty `dia`, since `extractTagValue` returns `''` for a missing tag) are already handled: they return `true`.

Both public consumers trust the result:

- `getBeachStatus` sets `isOffSeason: false` (`src/lib/beach-status-112.ts:328`), so the beach page shows the flag as current.
- `getBatchBeachFlags` keeps the entry as a live card flag (`src/lib/beach-status-112.ts:357`).

This is the same failure shape as LRN-023 (a malformed feed value silently coerced into a plausible one).

## Observed

Scratch vitest reusing the `buildXml` fixture and fetch mock from `src/lib/beach-status-112.test.ts:24-58`, one entry for Calabardina/Aguilas with `bandera: 'ROJA'` and the given `dia`:

```
dia=aa/bb/cccc isOffSeason=false batchFlag=ROJA
dia=01/08/2062 isOffSeason=false batchFlag=ROJA
dia=01/08/2025 isOffSeason=true batchFlag=undefined
```

The last line is the control: a genuinely old date is correctly stale.

## Impact

If the feed ever publishes a garbled or mistyped date, a red/yellow/green flag of unknown age is shown on the beach page and listing cards as if it were today's. Flag colour is safety information.

## Suggested fix

Fail closed: return `true` when the parsed date is invalid (`Number.isNaN(dataDate.getTime())`) or the parts are not all digits, and treat dates more than a day in the future as stale. Add regression cases for `aa/bb/cccc` and a future year next to the existing "marks stale data as off-season" test.
