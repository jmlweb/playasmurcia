---
id: TSK-217
title: Fix: Ask keyword rules turn beach names starting with Cala into a coves filter
status: pending
priority: P4
tags: [bug, ask]
created: 2026-12-23
source: report/RPT-092
depends-on: []
---

# Fix: Ask keyword rules turn beach names starting with Cala into a coves filter

## Description

### Summary

In the keyword rules behind the homepage free-text search, the stem `cala` matches the start of any word. Asking for "Calabardina" or "Calarreona" is read as "coves" and lists every beach tagged Calas instead of the named beach. "Cala Cortina" loses its name the same way.

### Details

- `src/features/ask/interpret-locally.ts:61` lists `cala` as a stem of the `calas` tag, and `hasStem` (line 158) matches it as a prefix, so `calabardina` and `calarreona` match.
- Once any filter is found, `interpretLocally` returns it and never tries a name search: the `query` fallback at the end of the function runs only when nothing matched.

Against the seeded database, `answerQuestion` without a model returned 48 beaches for each of "Calabardina", "Calarreona" and "Cala Cortina". `filterBeaches` with the same text as `q` returned exactly 1 beach for each.

The rules answer whenever the model is unavailable, fails, is rate-limited or returns nothing usable (`docs/business-rules.md:201`). When the model answers with usable filters, this path does not run.

### Reproduction

Save as `probe-tmp.ts` in the repo root and run `NODE_ENV= pnpm exec tsx probe-tmp.ts` (delete it afterwards):

```ts
import { readFileSync } from 'node:fs'
import { interpretLocally } from './src/features/ask/interpret-locally'
const load = (f: string) => JSON.parse(readFileSync(`data/${f}.json`, 'utf8'))
const catalog = { municipalities: load('municipalities'), seas: load('seas'), services: load('services'), activities: load('activities'), tags: load('tags') }
for (const q of ['Calabardina', 'Calarreona', 'Cala Cortina', 'Percheles']) console.log(q, '->', JSON.stringify(interpretLocally(q, catalog)))
```

Observed (2026-12-23):

```
Calabardina -> {"tags":["Calas"]}
Calarreona -> {"tags":["Calas"]}
Cala Cortina -> {"tags":["Calas"]}
Percheles -> {"query":"Percheles"}
```

Expected: the first three become a name search, as "Percheles" does.

Source report: `.backlog/reports/complete/RPT-092-ask-keyword-rules-turn-beach.md`

## Acceptance Criteria

- [ ] Without a model, asking for "Calabardina", "Calarreona" or "Cala Cortina" returns the named beach through a name search, not the Calas tag alone
- [ ] Generic wishes such as "cala tranquila" and "calas con perro" still set the Calas tag
- [ ] Regression tests in src/features/ask cover both groups

## Notes

## Learnings

## Progress Log

- [2026-12-23] Created