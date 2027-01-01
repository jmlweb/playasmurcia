---
id: RPT-099
title: Ask keyword rules list every beach when the question is a beach name of four words or more
type: bug
severity: low
status: triaged
created: 2027-01-01
triaged: 2027-01-01
task-id: TSK-226
---

## Summary

When the keyword rules answer the homepage search, a beach name of four words or more is treated as a sentence and filters nothing. The visitor asks for "Playa de La Torre Derribada" and gets all 193 beaches. 67 of the 193 beach names in the catalogue end this way.

## Evidence (main @ 1dcd013)

- `src/features/ask/interpret-locally.ts:178` sets `MAX_NAME_WORDS = 3`, and the end of `interpretLocally` returns `{}` for a longer text with no known word.
- The JSDoc of `interpretLocally` gives the reason: a longer text "is a sentence no beach name contains". The data says otherwise: 81 of the 193 names have more than three words, because "Playa de La" already uses three.
- `docs/business-rules.md:201` documents the three-word limit.

The rules answer when the model is unavailable, fails, is rate-limited or returns nothing usable. When the model answers with usable filters, this path does not run.

TSK-217 is a different cause in the same function: there the stem `cala` is found and sets a wrong filter. Here no word is found and the name search is skipped.

## Reproduction

Save as `probe-tmp.ts` in the repo root, run `NODE_ENV=test pnpm exec tsx probe-tmp.ts`, then delete it:

```ts
import { readFileSync } from 'node:fs'
import { interpretLocally } from './src/features/ask/interpret-locally'
const load = (f: string) => JSON.parse(readFileSync(`data/${f}.json`, 'utf8'))
const catalog = { municipalities: load('municipalities'), seas: load('seas'), services: load('services'), activities: load('activities'), tags: load('tags') }
const beaches: { name: string }[] = load('beaches')
const unread = beaches.filter((b) => Object.keys(interpretLocally(b.name, catalog)).length === 0)
console.log(beaches.length, unread.length)
for (const q of ['Playa de La Torre Derribada', 'Playa de La Llana', 'Torre Derribada']) console.log(q, '->', JSON.stringify(interpretLocally(q, catalog)))
```

Observed (2027-01-01):

```
193 67
Playa de La Torre Derribada -> {}
Playa de La Llana -> {}
Torre Derribada -> {"query":"Torre Derribada"}
```

`answerQuestion` without a model, run against the seeded database, returned 193 beaches for "Playa de La Torre Derribada".

Expected: a full beach name becomes a name search whatever its length.

## Note for the fix

`answerQuestion` already has the beaches, so it can check whether the text is part of a real name instead of counting words. That check could also settle TSK-217. Keep the rule from LRN-065: a negated question must not become an empty name search.
