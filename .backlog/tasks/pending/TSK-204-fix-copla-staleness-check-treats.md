---
id: TSK-204
title: Fix: COPLA staleness check treats unparseable or future dia values as fresh
status: pending
priority: P4
tags: []
created: 2026-12-11
source: report/RPT-087
depends-on: []
---

# Fix: COPLA staleness check treats unparseable or future dia values as fresh

## Description

Source: `.backlog/reports/complete/RPT-087-copla-staleness-check-treats-unparseable.md`

`isDataStale` (`src/lib/beach-status-112.ts:228-242`) compares `NaN > STALE_DAYS` for unparseable `dia` values and gets a negative age for future dates, so both are treated as current. Make it fail closed and cover both cases with regression tests. See the report for the reproduction output.

## Acceptance Criteria

- [ ] isDataStale in src/lib/beach-status-112.ts returns true when dia does not parse to a valid date (e.g. aa/bb/cccc)
- [ ] isDataStale returns true for dia values more than one day in the future
- [ ] getBeachStatus reports isOffSeason true and getBatchBeachFlags omits the beach for such entries
- [ ] Regression tests for an unparseable and a future dia sit next to the existing stale-data test in src/lib/beach-status-112.test.ts
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2026-12-11] Created