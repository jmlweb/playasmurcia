---
id: TSK-199
title: Fix: CI never runs validate-beaches.js, so invalid beach data deploys
status: complete
priority: P3
tags: []
created: 2026-11-23
source: report/RPT-082
depends-on: []
started: 2026-11-29
completed: 2026-11-29
---

# Fix: CI never runs validate-beaches.js, so invalid beach data deploys

## Description

### Description

`scripts/validate-beaches.js` is the only guard for beach editorial data (LRN-037), but `.github/workflows/ci.yml` never runs it, and every push to `main` deploys. Invalid data (missing `shoreBearing`, unpaired `**`, `#` headings in `access`) passes the full Vitest suite and ships.

Source report: `.backlog/reports/complete/RPT-082-ci-never-runs-validate-beachesjs-so.md` (evidence and reproduction).

### Approach

Add a `node scripts/validate-beaches.js` step to `ci.yml` before the deploy step. It needs no env vars or network and passes on current `main` (0 errors, 0 warnings). Update `docs/development.md` accordingly.

## Acceptance Criteria

- [x] CI runs node scripts/validate-beaches.js before the deploy step in .github/workflows/ci.yml
- [x] A change to data/beaches.json that the validator rejects fails CI (verified with the reproduction in RPT-082)
- [x] docs/development.md states that CI enforces the validator

## Notes

## Learnings

- LRN-058: validate-beaches.js reads data/ relative to cwd, so tests can run it on a temp copy
## Progress Log

- [2026-11-23] Created
- [2026-11-29] Started
- [2026-11-29] criterion 1 — evidence: pnpm vitest run src/lib/ci-data-validation.test.ts ('runs the validator unconditionally before the deploy step') → failed before the ci.yml edit, passes after (2026-11-29)
- [2026-11-29] criterion 2 — evidence: RPT-082 reproduction then node scripts/validate-beaches.js → exit 1 with the 3 expected errors (beaches 575, 601, 516); same check automated in src/lib/ci-data-validation.test.ts → passes (2026-11-29)
- [2026-11-29] criterion 3 — evidence: rg 'CI enforces the beach data validator' docs/development.md → match in the CI and deployment section; script table now says 'Every CI run (enforced)' (2026-11-29)
- [2026-11-29] Completed