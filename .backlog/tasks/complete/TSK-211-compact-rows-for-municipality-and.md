---
id: TSK-211
title: Compact rows for municipality and collection indexes on phones
status: complete
priority: P3
tags: [styling, responsive]
created: 2026-12-17
source: report/RPT-090
depends-on: []
started: 2026-12-17
completed: 2026-12-17
---

# Compact rows for municipality and collection indexes on phones

## Description

At 375px /colecciones is about 7,400px tall and /municipios about 4,200px, one large photo card per item. On desktop the Playas por mar row is half empty and card descriptions are cut mid-sentence by a two-line clamp. See .backlog/reports/complete/RPT-090-ui-review-2026-12-17-all-sections.md for the full directive.

## Acceptance Criteria

- [x] Below sm, /municipios and /colecciones list their items as compact rows like the homepage MunicipalityRow, with targets of at least 44px — evidence: MunicipalityRow on /municipios and new CollectionRow on /colecciones below sm; Playwright at 375px: no list link under 44px, page height 1,890px and 2,542px (were about 4,200px and 7,400px) (2026-12-17)
- [x] From sm up the photo cards stay as they are — evidence: Card grids kept behind hidden sm:grid; screenshots at 768 and 1280 (2026-12-17)
- [x] The two sea cards no longer leave half a row empty at 1280px — evidence: The two seas sit in a two-column row of wide cards (isWide); screenshot at 1280 (2026-12-17)
- [x] No collection card description ends in an ellipsis at 375px, 768px or 1280px — evidence: Descriptions rewritten to 60 characters or fewer, guarded by a test in collections.test.ts; Playwright found no clamped description at 375, 640, 768, 1024 or 1280 (2026-12-17)
- [x] Spanish copy keeps correct diacritics; if descriptions change in data, the production migration is run — evidence: Diacritics re-read; descriptions live in src/lib/collections.ts, not in data, so no migration was needed (2026-12-17)

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created
- [2026-12-17] Started
- [2026-12-17] Phone rows for both indexes, wide sea cards and one-line collection descriptions
- [2026-12-17] Completed