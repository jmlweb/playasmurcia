---
id: TSK-204
title: Fix: COPLA staleness check treats unparseable or future dia values as fresh
status: complete
priority: P4
tags: []
created: 2026-12-11
source: report/RPT-087
depends-on: []
started: 2026-12-14
completed: 2026-12-14
---

# Fix: COPLA staleness check treats unparseable or future dia values as fresh

## Description

Source: `.backlog/reports/complete/RPT-087-copla-staleness-check-treats-unparseable.md`

`isDataStale` (`src/lib/beach-status-112.ts:228-242`) compares `NaN > STALE_DAYS` for unparseable `dia` values and gets a negative age for future dates, so both are treated as current. Make it fail closed and cover both cases with regression tests. See the report for the reproduction output.

## Acceptance Criteria

- [x] isDataStale in src/lib/beach-status-112.ts returns true when dia does not parse to a valid date (e.g. aa/bb/cccc)
- [x] isDataStale returns true for dia values more than one day in the future
- [x] getBeachStatus reports isOffSeason true and getBatchBeachFlags omits the beach for such entries
- [x] Regression tests for an unparseable and a future dia sit next to the existing stale-data test in src/lib/beach-status-112.test.ts
- [x] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

- LRN-063: Local verification needs NODE_ENV unset and a seeded local.db
- LRN-064: new Date(y, m, d) silently rolls invalid dd/MM/yyyy into a real date
## Progress Log

- [2026-12-11] Created
- [2026-12-14] Started
- [2026-12-14] criterion 1 — evidence: pnpm vitest run src/lib/beach-status-112.test.ts → 'marks an unparseable dia as off-season' (aa/bb/cccc) and 'marks an out-of-range day dia' fail before the fix, pass after (2026-12-14)
- [2026-12-14] criterion 2 — evidence: pnpm vitest run src/lib/beach-status-112.test.ts → 'marks a future dia as off-season' (today+3) fails before, passes after; 'keeps tomorrow's dia current' passes (2026-12-14)
- [2026-12-14] criterion 3 — evidence: getBeachStatus isOffSeason=true and getBatchBeachFlags 'omits entries with an unparseable/future dia' (size 0) tests → 5 red before fix, 47/47 green after (2026-12-14)
- [2026-12-14] criterion 4 — evidence: new it.each cases sit right after 'marks stale data as off-season' and 'omits stale entries' in src/lib/beach-status-112.test.ts (2026-12-14)
- [2026-12-14] criterion 5 — evidence: pnpm build → built; pnpm check → clean; pnpm test (DATABASE_URL=file:./local.db, seeded as in CI) → 784 passed, 2 skipped (2026-12-14)
- [2026-12-14] Completed