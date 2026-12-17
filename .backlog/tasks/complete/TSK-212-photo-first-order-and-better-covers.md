---
id: TSK-212
title: Photo-first order and better covers for collections and stay zones
status: complete
priority: P3
tags: [styling, images]
created: 2026-12-17
source: report/RPT-090
depends-on: []
started: 2026-12-17
completed: 2026-12-17
---

# Photo-first order and better covers for collections and stay zones

## Description

Under Recomendados, /colecciones/calas-escondidas opens on a no-photo card and five of its first nine cards are placeholders. Five covers break the photo-selection rule: Mar Mediterráneo, Playas para perros and Deportes acuáticos on /colecciones; San Pedro del Pinatar and Santiago de la Ribera on /donde-alojarse. Related: TSK-194. See .backlog/reports/complete/RPT-090-ui-review-2026-12-17-all-sections.md for the full directive.

## Acceptance Criteria

- [x] In the Recomendados order, beaches with a photo come before beaches without one on collection and municipality pages — evidence: photoFirst in src/lib/beach-filters.ts, applied to the Recomendados order in src/routes/colecciones/$slug.tsx and src/routes/municipios/$slug.tsx. Playwright on /colecciones/calas-escondidas: the 5 beaches with a photo come first, then the 7 without (2026-12-17)
- [x] The five named covers show daylight, water and sand, with no high-rise close-up — evidence: Pinned by hand after viewing the candidates: Mar Mediterráneo 590 Calblanque, Playas para perros 524 La Calera, Deportes acuáticos 642 Cala de Leño, San Pedro del Pinatar 664 La Puntica, Santiago de la Ribera 668 Colón. 562, 585 and 667 can no longer cover a collection, so the rejected photos do not move to another card. Screenshots of /colecciones and /donde-alojarse at 1280 (2026-12-17)
- [x] A unit test covers the photo-first ordering — evidence: photoFirst tests in src/lib/beach-filters.test.ts; pinned and unfit cover tests in collection-covers.test.ts and stay-bases.test.ts (2026-12-17)
- [x] docs/business-rules.md describes the ordering rule — evidence: docs/business-rules.md, Photo-first order and Covers; coverBeachCode in docs/data-schema.md (2026-12-17)

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created
- [2026-12-17] Started
- [2026-12-17] Photo-first order on collection and municipality pages; five covers pinned by hand and three beaches barred from covers
- [2026-12-17] Completed