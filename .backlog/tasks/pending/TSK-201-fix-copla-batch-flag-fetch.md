---
id: TSK-201
title: Fix: COPLA batch flag fetch has no timeout, so a hung 112 feed stalls card flags and the home coast strip
status: pending
priority: P3
tags: []
created: 2026-12-02
source: report/RPT-084
depends-on: []
---

# Fix: COPLA batch flag fetch has no timeout, so a hung 112 feed stalls card flags and the home coast strip

## Description

### Description

`fetchAndCacheEntries` (`src/lib/beach-status-112.ts:283`) calls `fetch(COPLA_URL)` without a timeout. The batch callers `getBatchBeachFlags` and `getTodayBeachFlags` only catch rejections, so a hung 112 feed keeps them pending. As a result, the home coast strip stays loading and withholds its weather. On `/explorar` and the home featured cards, the card flags never settle, so the green-flag filter never becomes available. The single-beach paths already use `withTimeout`, and card weather uses `AbortSignal.timeout`.

Source report: `.backlog/reports/complete/RPT-084-copla-batch-flag-fetch-has.md` (evidence and reproduction).

### Approach

Pass `signal: AbortSignal.timeout(...)` to the COPLA fetch, matching `src/lib/open-meteo.ts:285`. The existing `catch` blocks in the batch functions then return the empty result. Add a Vitest regression test in `src/lib/beach-status-112.test.ts` with a never-resolving `fetch` mock.

## Acceptance Criteria

- [ ] The COPLA fetch in src/lib/beach-status-112.ts is bounded by a timeout (e.g. AbortSignal.timeout)
- [ ] getBatchBeachFlags and getTodayBeachFlags resolve to an empty result when fetch never settles, covered by a regression test with a never-resolving fetch mock and fake timers
- [ ] fetchCoastToday still returns weather when the COPLA feed hangs
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2026-12-02] Created