---
id: TSK-202
title: Fix: validate-beaches.js accepts non-integer municipality and sea indices
status: pending
priority: P3
tags: []
created: 2026-12-05
source: report/RPT-085
depends-on: []
---

# Fix: validate-beaches.js accepts non-integer municipality and sea indices

## Description

### Context

From `.backlog/reports/complete/RPT-085-validate-beachesjs-accepts-non-integer-municipality-and.md`.

`scripts/validate-beaches.js:107-113` range-checks `municipality` and `sea` without checking that they are integers. A string (`"0"`) or fractional (`0.5`) index passes the validator and CI, then `scripts/migrate-to-database.ts:232-244` throws after clearing every table (`scripts/migrate-to-database.ts:124-137`).

### Approach

Apply the same `Number.isInteger(value) && value >= 0 && value < list.length` test that TSK-200 added for `services`, `activities` and `tags` to `municipality` and `sea`. Add regression cases to `src/lib/ci-data-validation.test.ts`, which already runs the validator on a temp copy of `data/` (LRN-058).

## Acceptance Criteria

- [ ] scripts/validate-beaches.js reports an error when a beach municipality or sea is not an integer index within municipalities.json or seas.json
- [ ] A regression test in src/lib/ci-data-validation.test.ts covers a string municipality on an unresolved beach and a fractional sea index
- [ ] node scripts/validate-beaches.js still exits 0 on the current data/beaches.json
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2026-12-05] Created