---
id: TSK-191
title: Mar Menor latest IEO-CSIC report card
status: complete
priority: P4
tags: [feature, external-source]
created: 2026-11-08
source: task/TSK-152
depends-on: []
started: 2026-12-08
completed: 2026-12-08
---

# Mar Menor latest IEO-CSIC report card

## Description

Show a card on the Mar Menor collection page linking the latest BELICH report (https://belich.ieo.csic.es/publicaciones/) with its date and one-line conclusion; no live widget is possible from public sources.

## Acceptance Criteria

- [x] Card shows report date and link — evidence: pnpm vitest run src/features/collections/mar-menor-report-card.test.tsx → date, conclusion and PDF link shown; manual: Playwright screenshots of the card on /colecciones/mar-menor at 375 and 1280 px (2026-12-08) (2026-12-08)
- [x] Copy updated with each new report — evidence: copy lives in data/mar-menor-report.json (report of 15-10-2026, the newest period on belich.ieo.csic.es/publicaciones on 2026-12-08) with checkedOn shown in the card; refresh steps in docs/development.md, Mar Menor report (2026-12-08) (2026-12-08)

## Notes

## Learnings

## Progress Log

- [2026-11-08] Created
- [2026-12-08] Started
- [2026-12-08] Latest report by period covered is the rainfall-event update of 27-09 to 13-10-2026, newer than the June 2026 monitoring report named in RPT-079. Its date is the PDF creation date.
- [2026-12-08] Completed