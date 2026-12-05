---
id: TSK-201
title: Fix: COPLA batch flag fetch has no timeout, so a hung 112 feed stalls card flags and the home coast strip
status: complete
priority: P3
tags: []
created: 2026-12-02
source: report/RPT-084
depends-on: []
started: 2026-12-05
completed: 2026-12-05
---

# Fix: COPLA batch flag fetch has no timeout, so a hung 112 feed stalls card flags and the home coast strip

## Description

### Description

`fetchAndCacheEntries` (`src/lib/beach-status-112.ts:283`) calls `fetch(COPLA_URL)` without a timeout. The batch callers `getBatchBeachFlags` and `getTodayBeachFlags` only catch rejections, so a hung 112 feed keeps them pending. As a result, the home coast strip stays loading and withholds its weather. On `/explorar` and the home featured cards, the card flags never settle, so the green-flag filter never becomes available. The single-beach paths already use `withTimeout`, and card weather uses `AbortSignal.timeout`.

Source report: `.backlog/reports/complete/RPT-084-copla-batch-flag-fetch-has.md` (evidence and reproduction).

### Approach

Pass `signal: AbortSignal.timeout(...)` to the COPLA fetch, matching `src/lib/open-meteo.ts:285`. The existing `catch` blocks in the batch functions then return the empty result. Add a Vitest regression test in `src/lib/beach-status-112.test.ts` with a never-resolving `fetch` mock.

## Acceptance Criteria

- [x] The COPLA fetch in src/lib/beach-status-112.ts is bounded by a timeout (e.g. AbortSignal.timeout)
- [x] getBatchBeachFlags and getTodayBeachFlags resolve to an empty result when fetch never settles, covered by a regression test with a never-resolving fetch mock and fake timers
- [x] fetchCoastToday still returns weather when the COPLA feed hangs
- [x] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

- LRN-060: Use an AbortController with setTimeout, not AbortSignal.timeout, when a fetch timeout needs a fake-timer test
- LRN-061: Server-function handlers that lazy-import modules need vi.waitFor before advancing fake timers
## Progress Log

- [2026-12-02] Created
- [2026-12-05] Started
- [2026-12-05] criterion 1 — evidence: fetchCoplaXml in src/lib/beach-status-112.ts aborts the COPLA fetch after COPLA_FETCH_TIMEOUT_MS (3000 ms); test 'passes an abort signal to the COPLA fetch' → pass (2026-12-05)
- [2026-12-05] criterion 2 — evidence: pnpm vitest run src/lib/beach-status-112.test.ts → 'hung 112 feed' tests pass with the fix and fail (never settle) without it, using fake timers and a fetch mock that only rejects on abort (2026-12-05)
- [2026-12-05] criterion 3 — evidence: pnpm vitest run src/features/home/use-coast-today.test.ts → fetchCoastToday settles with Mar Menor weather and no flagsTime while the COPLA fetch hangs; fails without the fix (2026-12-05)
- [2026-12-05] criterion 4 — evidence: pnpm build → exit 0; pnpm check → exit 0; pnpm test → 747 passed, 2 skipped + tz 2 passed (2026-12-05)
- [2026-12-05] Completed