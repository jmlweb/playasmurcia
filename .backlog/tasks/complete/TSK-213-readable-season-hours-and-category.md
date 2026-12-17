---
id: TSK-213
title: Readable season, hours and category in the beach accessibility panel
status: complete
priority: P3
tags: [styling, data]
created: 2026-12-17
source: report/RPT-090
depends-on: []
started: 2026-12-17
completed: 2026-12-17
---

# Readable season, hours and category in the beach accessibility panel

## Description

The panel prints raw source strings such as Del 15/06/24 al 01/10/24 and Del 01/07 al 31/08 De 11:00h a 19:00h under a 2026 heading, and the FAMDIF category has no explanation. Q de Calidad 2024 sits beside Bandera Azul 2026 with no sign that it is older. Socorrista en temporada takes a row that the lifeguard hours already answer. See .backlog/reports/complete/RPT-090-ui-review-2026-12-17-all-sections.md for the full directive.

## Acceptance Criteria

- [x] Season and hours read as Spanish long dates and HH:MM–HH:MM ranges, in the format of the lifeguard hours — evidence: formatAccessibilitySeason and formatAccessibilityHours in src/lib/accessibility-format.ts, used by accessibility-panel.tsx. /playas/cala-cortina now reads Del 15 de junio al 1 de octubre de 2024 and Del 1 de julio al 31 de agosto: 11:00–19:00. A test runs every sheet in data/accessibility.json and finds no raw date, entity or h suffix (2026-12-17)
- [x] When the season year differs from the sheet year, the panel says so — evidence: The panel adds: Son las fechas de 2024: la ficha de 2026 no las actualiza (accessibility-panel.test.tsx; screenshot of Cala Cortina) (2026-12-17)
- [x] Each FAMDIF category has one line that says what it means for a wheelchair user — evidence: explainAccessibilityCategory, paraphrasing section 1 of the FAMDIF 2026 plan read from the PDF; a test checks every category in the data gets a line (2026-12-17)
- [x] A certification older than the current season is marked as such or hidden — evidence: isCertificationSeasonOld: Q de Calidad shows Dato de 2024, la última lista consultada; Bandera Azul keeps Temporada 2026 (2026-12-17)
- [x] Socorrista en temporada and its hours are one fact, not two rows — evidence: practical-info-card.tsx: with periods the single row is Socorrista en la temporada 2026 with the hours; the yes/no row shows only without periods (2026-12-17)
- [x] Unit tests cover the date and hours formatting — evidence: src/lib/accessibility-format.test.ts, 23 tests (2026-12-17)

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created
- [2026-12-17] Started
- [2026-12-17] Accessibility season, hours and category reworded at render time; old certification lists marked; lifeguard row merged with its hours
- [2026-12-17] Completed