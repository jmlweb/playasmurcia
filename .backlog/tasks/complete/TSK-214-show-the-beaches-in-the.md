---
id: TSK-214
title: Show the beaches in the GR-92 closing band
status: complete
priority: P3
tags: [styling]
created: 2026-12-17
source: report/RPT-090
depends-on: []
started: 2026-12-17
completed: 2026-12-17
---

# Show the beaches in the GR-92 closing band

## Description

The band titled Las playas del camino on /gr-92 holds one generic pill, so the headline promises beaches that the band does not show. See .backlog/reports/complete/RPT-090-ui-review-2026-12-17-all-sections.md for the full directive.

## Acceptance Criteria

- [x] The band lists the beaches at the stage points as compact beach cards, or its title says what it holds — evidence: StageBeachRow (src/features/gr92/stage-beach-row.tsx) lists the six stage beaches in the band, each with thumbnail, stage and town (2026-12-17)
- [x] The band keeps the Fuente y avisos disclosure — evidence: The Fuente y avisos disclosure and the Ver todas las playas link follow the rows (2026-12-17)
- [x] Checked at 375px and 1280px — evidence: Playwright screenshots at 375px (one column, no horizontal overflow) and 1280px (three columns) (2026-12-17)

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created
- [2026-12-17] Started
- [2026-12-17] Closing band lists the beaches at the stage points
- [2026-12-17] Completed