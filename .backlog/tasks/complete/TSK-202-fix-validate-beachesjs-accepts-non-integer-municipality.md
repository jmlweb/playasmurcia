---
id: TSK-202
title: Fix: validate-beaches.js accepts non-integer municipality and sea indices
status: complete
priority: P3
tags: []
created: 2026-12-05
source: report/RPT-085
depends-on: []
started: 2026-12-08
completed: 2026-12-08
---

# Fix: validate-beaches.js accepts non-integer municipality and sea indices

## Description

### Context

From `.backlog/reports/complete/RPT-085-validate-beachesjs-accepts-non-integer-municipality-and.md`.

`scripts/validate-beaches.js:107-113` range-checks `municipality` and `sea` without checking that they are integers. A string (`"0"`) or fractional (`0.5`) index passes the validator and CI, then `scripts/migrate-to-database.ts:232-244` throws after clearing every table (`scripts/migrate-to-database.ts:124-137`).

### Approach

Apply the same `Number.isInteger(value) && value >= 0 && value < list.length` test that TSK-200 added for `services`, `activities` and `tags` to `municipality` and `sea`. Add regression cases to `src/lib/ci-data-validation.test.ts`, which already runs the validator on a temp copy of `data/` (LRN-058).

## Acceptance Criteria

- [x] scripts/validate-beaches.js reports an error when a beach municipality or sea is not an integer index within municipalities.json or seas.json
- [x] A regression test in src/lib/ci-data-validation.test.ts covers a string municipality on an unresolved beach and a fractional sea index
- [x] node scripts/validate-beaches.js still exits 0 on the current data/beaches.json
- [x] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

- LRN-062: NODE_ENV=production in the shell breaks local seeding and React tests
## Progress Log

- [2026-12-05] Created
- [2026-12-08] Started
- [2026-12-08] criterion 1 — evidence: validator on a data copy with beach 528 municipality "0" and a sea of 0.5 → exit 1 with "Beach 528: invalid municipality index '0'" and "invalid sea index '0.5'" (2026-12-08)
- [2026-12-08] criterion 2 — evidence: pnpm vitest run src/lib/ci-data-validation.test.ts → new case failed before the fix (validator exit 0), 6/6 pass after (2026-12-08)
- [2026-12-08] criterion 3 — evidence: node scripts/validate-beaches.js → exit 0, Errors: 0, Warnings: 0 (2026-12-08)
- [2026-12-08] criterion 4 — evidence: pnpm build → exit 0; pnpm check → exit 0; pnpm test → 93 files passed, 748 tests passed, 2 skipped (2026-12-08)
- [2026-12-08] Completed