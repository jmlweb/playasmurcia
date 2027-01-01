---
id: TSK-225
title: Fix: COPLA lookup hides a red flag or closure on the second segment of two San Pedro beaches
status: pending
priority: P3
tags: [bug, beach-status, copla]
created: 2027-01-01
source: report/RPT-098
depends-on: []
---

# Fix: COPLA lookup hides a red flag or closure on the second segment of two San Pedro beaches

## Description

### Scope

`findCoplaEntry` (`src/lib/beach-status-112.ts`) returns the first direct name match before it looks at segments. Rank that match together with the entries that have the same bare name (`segmentNamesMatch`), using the existing severity and staleness rules.

Do not loosen the name rules: LRN-025 explains why the text in parentheses is never an alias and why bare names are compared by equality. It also describes how to check a matcher change against a saved copy of the feed. `BARCO PERDIDO III (ZEUS)` stays out of scope, because two site beaches could claim it.

Evidence and reproduction are in the source report: `.backlog/reports/complete/RPT-098-copla-lookup-hides-a-red.md`

## Acceptance Criteria

- [ ] With VILLANANITOS green and VILLANANITOS II (MOLINO) red today, Playa de Villananitos shows the red flag in getBatchBeachFlags, getBeachStatus and getTodayBeachFlags
- [ ] With TORRE DERRIBADA green and TORRE DERRIBADA II (COTO) closed today, Playa de La Torre Derribada shows the closure
- [ ] A stale entry on one segment does not hide a current flag on the other
- [ ] On a saved copy of the live feed, every other beach keeps the entry it matches today
- [ ] Regression tests in src/lib/beach-status-112.test.ts cover both beaches and fail before the fix
- [ ] docs/business-rules.md describes how the direct match and the segments combine
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2027-01-01] Created