---
id: TSK-211
title: Compact rows for municipality and collection indexes on phones
status: pending
priority: P3
tags: [styling, responsive]
created: 2026-12-17
source: report/RPT-090
depends-on: []
---

# Compact rows for municipality and collection indexes on phones

## Description

At 375px /colecciones is about 7,400px tall and /municipios about 4,200px, one large photo card per item. On desktop the Playas por mar row is half empty and card descriptions are cut mid-sentence by a two-line clamp. See .backlog/reports/complete/RPT-090-ui-review-2026-12-17-all-sections.md for the full directive.

## Acceptance Criteria

- [ ] Below sm, /municipios and /colecciones list their items as compact rows like the homepage MunicipalityRow, with targets of at least 44px
- [ ] From sm up the photo cards stay as they are
- [ ] The two sea cards no longer leave half a row empty at 1280px
- [ ] No collection card description ends in an ellipsis at 375px, 768px or 1280px
- [ ] Spanish copy keeps correct diacritics; if descriptions change in data, the production migration is run

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created