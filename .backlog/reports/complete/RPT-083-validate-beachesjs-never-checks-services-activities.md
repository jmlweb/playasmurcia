---
id: RPT-083
title: validate-beaches.js never checks services, activities or tags indices
type: bug
severity: medium
status: triaged
created: 2026-11-29
triaged: 2026-11-29
task-id: TSK-200
---

## Summary

`scripts/validate-beaches.js` does not check the `services`, `activities` or `tags` arrays of a beach. They are not required fields, and their indices are never range-checked. `docs/data-schema.md` documents both rules as validation rules, so the documented guard does not exist.

## Evidence

- `scripts/validate-beaches.js:65-78`: `requiredFields` omits `services`, `activities` and `tags`.
- `scripts/validate-beaches.js:103-109`: only the `municipality` and `sea` indices are range-checked.
- `docs/data-schema.md:358-360`: documents "Array of valid indices" for `activities`, `services` and `tags`. Nothing enforces it.
- `docs/data-schema.md:359` says `services` indices are 0-8, but `data/services.json` has 10 entries (valid indices 0-9).
- `scripts/migrate-to-database.ts:309-315` (and the matching activity and tag loops): an unknown index only logs a warning and drops the relation. A missing array throws, after the script has already cleared every table (`scripts/migrate-to-database.ts:126-134`).

## Reproduction

In a scratch copy of `data/` and `scripts/`:

```sh
jq '.[0].services += [99] | .[0].tags += [42] | .[0].activities += [-1] | del(.[1].services)' data/beaches.json > b.json && mv b.json data/beaches.json
node scripts/validate-beaches.js; echo "exit=$?"
```

Observed:

```
Total beaches: 193
Errors: 0
Warnings: 0
exit=0
```

Seeding a fresh local DB from the same data (`DATABASE_URL=file:<tmp>/local.db`, `drizzle-kit push --force`, then `tsx scripts/migrate-to-database.ts`) prints:

```
  ⚠️  Service index 99 not found for beach 575
❌ Migration failed: TypeError: beach.services is not iterable
```

## Why this is not covered elsewhere

- TSK-199 (RPT-082) makes CI run the validator. These errors still pass after it lands, because the validator does not detect them.
- LRN-046 covers a transient Turso failure that a rerun fixes. This failure is deterministic: a rerun of the production migration crashes the same way, after the tables are cleared, and leaves the live site without services, activities and tags.

## Suggested fix

In `scripts/validate-beaches.js`, require `services`, `activities` and `tags` to be arrays, and reject any entry that is not an integer index into `data/services.json`, `data/activities.json` or `data/tags.json`. Correct the `services` range in `docs/data-schema.md`.
