---
id: TSK-200
title: Fix: validate-beaches.js never checks services, activities or tags indices
status: complete
priority: P3
tags: []
created: 2026-11-29
source: report/RPT-083
depends-on: []
started: 2026-12-02
completed: 2026-12-02
---

# Fix: validate-beaches.js never checks services, activities or tags indices

## Description

### Description

`scripts/validate-beaches.js` never checks the `services`, `activities` or `tags` arrays. A bad index passes validation and is then silently dropped by `scripts/migrate-to-database.ts`. A missing array passes validation and then crashes the migration after every table is cleared. `docs/data-schema.md:358-360` documents index rules that nothing enforces, and states the wrong `services` range (0-8; `data/services.json` has 10 entries).

Source report: `.backlog/reports/complete/RPT-083-validate-beachesjs-never-checks-services-activities.md` (evidence and reproduction).

### Approach

Load `data/services.json` and `data/activities.json` next to the existing `data/tags.json` read. For each beach, require the three fields to be arrays and push an error for every entry that is not an integer in `[0, list.length)`. Update `docs/data-schema.md`. Complements TSK-199, which makes CI run the validator.

## Acceptance Criteria

- [x] scripts/validate-beaches.js reports an error when services, activities or tags is missing or not an array
- [x] scripts/validate-beaches.js reports an error for any services, activities or tags entry that is not an integer index into data/services.json, data/activities.json or data/tags.json
- [x] The reproduction in RPT-083 makes node scripts/validate-beaches.js exit 1, and current data/beaches.json still passes with 0 errors
- [x] docs/data-schema.md states the correct services index range (0-9) and that the validator enforces these rules

## Notes

## Learnings

- LRN-059: migrate-to-database.ts targets Turso whenever NODE_ENV=production
## Progress Log

- [2026-11-29] Created
- [2026-12-02] Started
- [2026-12-02] criterion 1 — evidence: pnpm vitest run src/lib/ci-data-validation.test.ts → 'activities'/'tags'/'services' must be an array errors, exit 1 (2026-12-02)
- [2026-12-02] criterion 2 — evidence: pnpm vitest run src/lib/ci-data-validation.test.ts → invalid index errors for 99, 42, -1, 1.5 and '2' (2026-12-02)
- [2026-12-02] criterion 3 — evidence: RPT-083 jq reproduction in scratch copy + node scripts/validate-beaches.js → 4 errors, exit=1; committed data → Errors: 0 (2026-12-02)
- [2026-12-02] criterion 4 — evidence: docs/data-schema.md services range 0-9 (diagram and References) plus validator enforcement paragraph (2026-12-02)
- [2026-12-02] Completed