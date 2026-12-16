---
id: TSK-205
title: Fix: COPLA segment match picks a stale closure over a fresh red flag
status: complete
priority: P2
tags: []
created: 2026-12-14
source: report/RPT-088
depends-on: []
completed: 2026-12-16
started: 2026-12-16
---

# Fix: COPLA segment match picks a stale closure over a fresh red flag

## Description

Source: `.backlog/reports/complete/RPT-088-copla-segment-match-picks-a.md`

`findCoplaEntry` picks the most severe segment before staleness is checked, so a stale closure on one segment hides a fresh red flag on its sibling (`src/lib/beach-status-112.ts:179-211`, `:328`, `:357`). Drop stale segment entries before ranking by severity, as `getTodayBeachFlags` already does. See the report for the reproduction.

## Acceptance Criteria

- [x] Segment matching in src/lib/beach-status-112.ts ignores stale segment entries when a fresh sibling exists, before picking the most severe flag — evidence: mostSevereCurrentEntry in src/lib/beach-status-112.ts filters stale segment and alias entries before ranking; vitest run src/lib/beach-status-112.test.ts → 50 passed (2026-12-16)
- [x] getBatchBeachFlags returns the fresh ROJA flag for the PONIENTE I (stale PLAYA CERRADA) / PONIENTE II (fresh ROJA) case from RPT-088 — evidence: test: returns a fresh segment flag when a sibling segment holds a stale closure → pass (fails without the fix) (2026-12-16)
- [x] getBeachStatus returns the fresh entry with isOffSeason false for the same case — evidence: test: prefers a fresh segment over a stale, more severe sibling → pass (fails without the fix) (2026-12-16)
- [x] Regression tests for both functions in src/lib/beach-status-112.test.ts — evidence: 3 new tests in src/lib/beach-status-112.test.ts (getBeachStatus x2, getBatchBeachFlags x1) → pass (2026-12-16)
- [x] pnpm build, pnpm test and pnpm check pass — evidence: pnpm build → built; pnpm test → 828 passed, exit 0; pnpm check → exit 0 (2026-12-16)

## Notes

## Learnings

## Progress Log

- [2026-12-14] Created
- [2026-12-16] Segment and alias matches now rank only current entries when any exists; all-stale groups keep the off-season status. docs/business-rules.md updated.
- [2026-12-16] Completed