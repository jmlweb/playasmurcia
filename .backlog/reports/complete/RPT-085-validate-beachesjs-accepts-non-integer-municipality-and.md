---
id: RPT-085
title: validate-beaches.js accepts non-integer municipality and sea indices
type: bug
severity: medium
status: triaged
created: 2026-12-05
triaged: 2026-12-05
task-id: TSK-202
---

## Summary

`scripts/validate-beaches.js` checks the `municipality` and `sea` references only with a range comparison. A string index (`"0"`) or a fractional one (`0.5`) passes, because `<` and `>=` coerce or compare it numerically. `scripts/migrate-to-database.ts` looks the index up in a `Map<number, number>`, finds nothing, and throws after it has cleared every table. `docs/data-schema.md` documents both fields as "Valid index", so the documented guard is incomplete.

## Evidence

- `scripts/validate-beaches.js:107-113`: `beach.municipality < 0 || beach.municipality >= municipalities.length` and the same test for `sea`. No `Number.isInteger` check, unlike the relation check at `scripts/validate-beaches.js:115-127` that TSK-200 added.
- `scripts/validate-beaches.js:274-292`: the zone check (`zonesById.get(beach.zone).municipalities.includes(beach.municipality)`) catches a string municipality only on beaches that have a zone. Beaches listed in `data/zones.json` `unresolved` (`528`, `689`) have no zone, and nothing guards `sea` at all.
- `scripts/migrate-to-database.ts:124-137`: every table is cleared first.
- `scripts/migrate-to-database.ts:232-244`: `municipalityIdMap.get(beach.municipality)` / `seaIdMap.get(beach.sea)` miss and the script throws.
- `docs/data-schema.md` (References): "`municipality`: Valid index 0-8", "`sea`: Valid index 0-1".

## Reproduction

In a scratch copy of the repo (validator reads `data/` relative to cwd, see LRN-058):

```sh
jq '.[1].sea = 0.5' data/beaches.json > b.json && mv b.json data/beaches.json
node scripts/validate-beaches.js; echo "exit=$?"
```

Observed:

```
Total beaches: 193
Errors: 0
Warnings: 0
exit=0
```

Seeding a fresh local DB from the same data (`DATABASE_URL=file:<tmp>/local.db`, `pnpm drizzle-kit push --force`, then `pnpm tsx scripts/migrate-to-database.ts` with `NODE_ENV` unset):

```
  ✓ Tables cleared
❌ Migration failed: Error: Sea index 0.5 not found for beach 601
```

Same result with a string municipality on an unresolved beach:

```sh
jq '(.[] | select(.code=="528") | .municipality) |= tostring' data/beaches.json > b.json && mv b.json data/beaches.json
```

Validator: `Errors: 0`, exit 0. Migration: `✓ Tables cleared` then `❌ Migration failed: Error: Municipality index 0 not found for beach 528`.

## Impact

CI runs the validator as the only guard for editorial data (TSK-199), and the production Turso migration is run by hand before pushing. A JSON edit that writes the index as a string or a non-integer passes CI, and the production migration then crashes after clearing every table, leaving the live site without beaches until the JSON is fixed and the migration rerun.

## Why this is not covered elsewhere

- RPT-083 / TSK-200 added integer checks for `services`, `activities` and `tags` only.
- LRN-037 states the validator is the only guard; LRN-059 covers `NODE_ENV=production` targeting Turso, not this.

## Suggested fix

In `scripts/validate-beaches.js`, reject `municipality` and `sea` values that are not integers (`!Number.isInteger(value) || value < 0 || value >= list.length`). Add a regression test next to the TSK-200 one.
