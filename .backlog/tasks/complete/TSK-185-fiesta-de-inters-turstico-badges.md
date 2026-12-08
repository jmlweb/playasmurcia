---
id: TSK-185
title: Fiesta de interés turístico badges per coastal municipality
status: complete
priority: P4
tags: [data, content, municipalities]
created: 2026-11-08
source: task/TSK-152
depends-on: []
started: 2026-12-08
completed: 2026-12-08
---

# Fiesta de interés turístico badges per coastal municipality

## Description

Add the official tourist-interest declarations (Internacional, Nacional, Regional) to the municipality pages, from the ITREM lists updated September 2026 (DOCUMENTOS_4_1896/1897/1899.pdf) with the BOE/BORM reference per fiesta. Coastal municipalities only; Mazarrón has none.

## Acceptance Criteria

- [x] Each fiesta carries its level and BOE or BORM reference — evidence: pnpm vitest run src/lib/municipality-facts.test.ts → 15 fiestas, each with a known level and a BOE or BORM issue and link; every declaration read in the gazette on 2026-12-08 (2026-12-08) (2026-12-08)
- [x] Shown on the municipality page with the ITREM list cited — evidence: pnpm vitest run src/features/municipalities/municipality-facts-panel.test.tsx → San Javier lists its three fiestas with level badges and the ITREM lists as source; manual: screenshot of /municipios/san-javier (2026-12-08) (2026-12-08)
- [x] Mazarrón shows no badge — evidence: same test file → Mazarrón renders no fiestas block and no level badge (2026-12-08) (2026-12-08)

## Notes

## Learnings

## Progress Log

- [2026-11-08] Created
- [2026-12-08] Started
- [2026-12-08] Los Alcázares Incursiones Berberiscas was declared on 30-03-2026 (BORM 75, 1-04-2026). Virgen del Carmen (1965) and Semana de la Huerta (1985) are State declarations in the BOE; ITREM lists them as Regional.
- [2026-12-08] Completed