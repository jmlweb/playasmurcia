---
id: TSK-213
title: Readable season, hours and category in the beach accessibility panel
status: pending
priority: P3
tags: [styling, data]
created: 2026-12-17
source: report/RPT-090
depends-on: []
---

# Readable season, hours and category in the beach accessibility panel

## Description

The panel prints raw source strings such as Del 15/06/24 al 01/10/24 and Del 01/07 al 31/08 De 11:00h a 19:00h under a 2026 heading, and the FAMDIF category has no explanation. Q de Calidad 2024 sits beside Bandera Azul 2026 with no sign that it is older. Socorrista en temporada takes a row that the lifeguard hours already answer. See .backlog/reports/complete/RPT-090-ui-review-2026-12-17-all-sections.md for the full directive.

## Acceptance Criteria

- [ ] Season and hours read as Spanish long dates and HH:MM–HH:MM ranges, in the format of the lifeguard hours
- [ ] When the season year differs from the sheet year, the panel says so
- [ ] Each FAMDIF category has one line that says what it means for a wheelchair user
- [ ] A certification older than the current season is marked as such or hidden
- [ ] Socorrista en temporada and its hours are one fact, not two rows
- [ ] Unit tests cover the date and hours formatting

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created