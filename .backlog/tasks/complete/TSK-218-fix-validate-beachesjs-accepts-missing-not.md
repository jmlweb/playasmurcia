---
id: TSK-218
title: Fix: validate-beaches.js accepts missing NOT NULL fields and unknown enum values
status: complete
priority: P3
tags: [bug, data, validation]
created: 2026-12-26
source: report/RPT-093
depends-on: []
started: 2026-12-29
completed: 2026-12-29
---

# Fix: validate-beaches.js accepts missing NOT NULL fields and unknown enum values

## Description

### Summary

`scripts/validate-beaches.js` passes beach data that breaks the production migration or silently hides a beach from filters:

1. **Missing NOT NULL fields.** `dogFriendly`, `lifeguard`, `orientation` and `instagramHashtag` are `NOT NULL` in the database but absent from the validator's required fields. The migration clears every table first and then throws on the insert, leaving the target database without beaches.
2. **Unknown enum values.** `accessDifficulty`, `occupancyLevel`, `bestSeason` and `certifications` are never checked against their documented values. A typo migrates cleanly and the beach drops out of every option of that filter.

### Evidence

- `scripts/validate-beaches.js:69-82`: `requiredFields` omits the four fields. Nothing else in the script reads them, nor the four enum fields.
- `src/db/schema.ts:60,61,65,67`: the four columns are `.notNull()`.
- `scripts/migrate-to-database.ts:124-134`: all tables are cleared before any insert, with no transaction.
- `docs/data-schema.md:80,84,98`: documented values for `occupancyLevel`, `certifications` and `accessDifficulty`.
- `src/lib/beach-filters.ts:290-302`: the access and occupancy filters match exact values only.
- `docs/development.md:138`: the production migration is run by hand before pushing. CI seeds its own throwaway database, so it would only catch the missing field after production was already cleared.

RPT-083 and RPT-085 (TSK-200, TSK-202) fixed the relation arrays and the `municipality`/`sea` indices. These fields were not covered.

### Reproduction (2026-12-26, main @ 59e5c97)

In a scratch copy of the repo, with `NODE_ENV` unset, `DATABASE_URL=file:./local.db` and `pnpm drizzle-kit push --force` done. Never run it against Turso.

```sh
cp data/beaches.json orig.json
jq 'del(.[1].dogFriendly)' orig.json > data/beaches.json
node scripts/validate-beaches.js                 # Errors: 0
pnpm tsx scripts/migrate-to-database.ts          # exit 1

jq '.[1].accessDifficulty="Easy" | .[1].occupancyLevel="baja" | .[1].bestSeason=["verano"] | .[1].certifications=["bandera-azul"]' orig.json > data/beaches.json
node scripts/validate-beaches.js                 # Errors: 0
pnpm tsx scripts/migrate-to-database.ts          # exit 0
```

Observed:

- Each of the four fields, removed on its own: validator `Errors: 0`, then the migration exits 1. For `dogFriendly`: `SQLITE_CONSTRAINT: NOT NULL constraint failed: beaches.dog_friendly`.
- Bad enum values: validator `Errors: 0`, migration exit 0. `filterBeaches` with every access level selected, and with every occupancy level selected, no longer returns the beach (601, Cala Aguilar). The Vitest suites under `src/lib`, `src/features/beaches` and `src/i18n` still pass (996 tests).

The committed data is clean today: this is a missing guard, not a live data error.

Source report: `.backlog/reports/complete/RPT-093-validate-beachesjs-accepts-missing-not-null.md`

## Acceptance Criteria

- [x] validate-beaches.js exits 1 when dogFriendly, lifeguard, orientation or instagramHashtag is missing from a beach
- [x] validate-beaches.js exits 1 when accessDifficulty, occupancyLevel, bestSeason or certifications holds a value outside the ones documented in docs/data-schema.md; leaving out an optional field stays valid
- [x] The committed data/beaches.json still validates with 0 errors
- [x] Regression tests run the validator on a temporary copy of the data for both groups
- [x] docs/data-schema.md Validation Rules lists the new checks

## Notes

## Learnings

## Progress Log

- [2026-12-26] Created
- [2026-12-29] Started
- [2026-12-29] criterion 1 — evidence: pnpm vitest run src/lib/ci-data-validation.test.ts → 4 'fails when <field> is missing' cases pass (failed before the fix) (2026-12-29)
- [2026-12-29] criterion 2 — evidence: pnpm vitest run src/lib/ci-data-validation.test.ts → 6 bad-value cases and the 'optional enum fields are left out' case pass (the 6 failed before the fix) (2026-12-29)
- [2026-12-29] criterion 3 — evidence: node scripts/validate-beaches.js → Errors: 0, Warnings: 0 (2026-12-29)
- [2026-12-29] criterion 4 — evidence: pnpm vitest run src/lib/ci-data-validation.test.ts → both groups spawn the validator on a mkdtemp copy of data/; 17 tests pass (2026-12-29)
- [2026-12-29] criterion 5 — evidence: git diff docs/data-schema.md → new 'Required Fields' and 'Enumerated Fields' subsections under Validation Rules (2026-12-29)
- [2026-12-29] Completed