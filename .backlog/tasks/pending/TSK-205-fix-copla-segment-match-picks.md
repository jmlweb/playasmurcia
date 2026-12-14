---
id: TSK-205
title: Fix: COPLA segment match picks a stale closure over a fresh red flag
status: pending
priority: P2
tags: []
created: 2026-12-14
source: report/RPT-088
depends-on: []
---

# Fix: COPLA segment match picks a stale closure over a fresh red flag

## Description

Source: `.backlog/reports/complete/RPT-088-copla-segment-match-picks-a.md`

`findCoplaEntry` picks the most severe segment before staleness is checked, so a stale closure on one segment hides a fresh red flag on its sibling (`src/lib/beach-status-112.ts:179-211`, `:328`, `:357`). Drop stale segment entries before ranking by severity, as `getTodayBeachFlags` already does. See the report for the reproduction.

## Acceptance Criteria

- [ ] Segment matching in src/lib/beach-status-112.ts ignores stale segment entries when a fresh sibling exists, before picking the most severe flag
- [ ] getBatchBeachFlags returns the fresh ROJA flag for the PONIENTE I (stale PLAYA CERRADA) / PONIENTE II (fresh ROJA) case from RPT-088
- [ ] getBeachStatus returns the fresh entry with isOffSeason false for the same case
- [ ] Regression tests for both functions in src/lib/beach-status-112.test.ts
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2026-12-14] Created