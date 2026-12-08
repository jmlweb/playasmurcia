---
id: TSK-189
title: Coastal summer health points (SUAP, UME, SVAE) 2026
status: complete
priority: P4
tags: [data, external-source]
created: 2026-11-08
source: task/TSK-152
depends-on: []
started: 2026-12-08
completed: 2026-12-08
---

# Coastal summer health points (SUAP, UME, SVAE) 2026

## Description

Add the 8 coastal SUAP, the Los Alcázares UME, La Manga Norte SVAE and the Veneziola summer consultorio from the SMS note of 30-06-2026 to the municipality pages, with hours and dates.

## Acceptance Criteria

- [x] Each point cites the SMS note — evidence: pnpm vitest run src/features/municipalities/municipality-facts-panel.test.tsx → the list links the Servicio Murciano de Salud note of 30-06-2026 (official murciasalud.es URL) as the source of every point (2026-12-08) (2026-12-08)
- [x] Dates shown so stale data is visible — evidence: same test → heading names the summer of 2026, Los Alcázares shows 26 June to 18 October 2026 and the footnote gives the plan end, 30 September 2026; manual: screenshot of /municipios/mazarron (2026-12-08) (2026-12-08)

## Notes

## Learnings

## Progress Log

- [2026-11-08] Created
- [2026-12-08] Started
- [2026-12-08] Veneziola consultorio left out: the official note does not mention it. The note gives hours only for the Águilas SUAP reinforcement and the Puerto de Mazarrón cover, and dates only for Los Alcázares and the Puerto de Mazarrón SVAE.
- [2026-12-08] Completed