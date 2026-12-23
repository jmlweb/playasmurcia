---
id: TSK-216
title: Fix: Ask keyword rules read negated wishes as the opposite filter
status: pending
priority: P3
tags: [bug, ask]
created: 2026-12-23
source: report/RPT-091
depends-on: []
---

# Fix: Ask keyword rules read negated wishes as the opposite filter

## Description

### Summary

The keyword rules behind the homepage free-text search read a negated wish as the wish itself. "playa poco concurrida" (a beach with few people) filters by `occupancy: high`, the opposite of what was asked.

### Details

- `src/features/ask/interpret-locally.ts:243-247` sets `occupancy` to `high` when any `BusyStems` entry matches (`concurrida`, `busy`, `crowded`, lines 135-142). Only the fixed phrases in `QuietStems` (lines 121-134, such as "not crowded") are checked first, so any other negation falls through to `high`.
- `NegationWords` (line 54) is applied only to the need flags (lines 216-223). `matchNamed` (services, activities and tags) never looks at it, so "sin rocas" asks for rocky beaches.
- The comment at line 217 states the intended behaviour: "sin perros" asks for the opposite, which no filter can express, so the filter is left out. `interpret-locally.test.ts` covers that for `dogFriendly` only.

The rules answer whenever the model is unavailable, fails, is rate-limited or returns nothing usable (`docs/business-rules.md:201`). When the model answers with usable filters, this path does not run.

### Reproduction

Save as `probe-tmp.ts` in the repo root and run `NODE_ENV= pnpm exec tsx probe-tmp.ts` (delete it afterwards):

```ts
import { readFileSync } from 'node:fs'
import { interpretLocally } from './src/features/ask/interpret-locally'
const load = (f: string) => JSON.parse(readFileSync(`data/${f}.json`, 'utf8'))
const catalog = { municipalities: load('municipalities'), seas: load('seas'), services: load('services'), activities: load('activities'), tags: load('tags') }
for (const q of ['playa poco concurrida', 'playa no concurrida', 'less crowded beach', 'not very busy', 'playa sin rocas', 'playa sin parking', 'playa no nudista']) console.log(q, '->', JSON.stringify(interpretLocally(q, catalog)))
```

Observed (2026-12-23):

```
playa poco concurrida -> {"occupancy":"high"}
playa no concurrida -> {"occupancy":"high"}
less crowded beach -> {"occupancy":"high"}
not very busy -> {"occupancy":"high"}
playa sin rocas -> {"tags":["Rocosa"]}
playa sin parking -> {"services":["Parking"]}
playa no nudista -> {"tags":["Nudista"]}
```

Expected: the four crowd questions give `occupancy: low`; the last three do not add the negated service or tag.

Source report: `.backlog/reports/complete/RPT-091-ask-keyword-rules-read-negated.md`

## Acceptance Criteria

- [ ] interpretLocally gives occupancy low, never high, for "playa poco concurrida", "playa no concurrida", "less crowded beach" and "not very busy"
- [ ] interpretLocally leaves out the negated tag or service for "playa sin rocas", "playa sin parking" and "playa no nudista"
- [ ] Unnegated wishes keep their current filters: existing interpret-locally tests pass unchanged
- [ ] Regression tests in src/features/ask/interpret-locally.test.ts cover the Spanish and English cases above

## Notes

## Learnings

## Progress Log

- [2026-12-23] Created