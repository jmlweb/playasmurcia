---
id: TSK-209
title: Give each guide and collection page its own hero photo
status: complete
priority: P2
tags: [styling, images]
created: 2026-12-17
source: report/RPT-090
depends-on: []
started: 2026-12-17
completed: 2026-12-17
---

# Give each guide and collection page its own hero photo

## Description

hero-municipios is the hero of /municipios, /cuando-ir, /donde-alojarse and /gr-92, and hero-colecciones is the hero of /colecciones and every /colecciones/$slug. The guidelines forbid reusing a hero on an index and its detail pages. See .backlog/reports/complete/RPT-090-ui-review-2026-12-17-all-sections.md for the full directive.

## Acceptance Criteria

- [x] /cuando-ir, /donde-alojarse and /gr-92 each open on a different hero photo, none shared with /municipios — evidence: hero-cuando-ir.jpg, hero-donde-alojarse.jpg and hero-gr-92.jpg wired in src/routes/cuando-ir.tsx, donde-alojarse.tsx and gr-92.tsx; /municipios keeps hero-municipios (2026-12-17)
- [x] Each /colecciones/$slug hero uses a photo of one of its own beaches with pictureQualityScore 3, falling back to hero-colecciones only when none exists — evidence: pickCollectionHeroPicture in src/lib/collection-covers.ts (cover beach when score 3, else best score-3 member, else hero-colecciones); unit tests in collection-covers.test.ts (2026-12-17)
- [x] New hero files are optimized and synced to R2, and documented where the existing heroes are — evidence: pnpm optimize:images made 24 variants; pnpm sync:pictures uploaded 27 files, img.playasmurcia.com returns 200; table in docs/ui-guidelines.md, Hero files (2026-12-17)
- [x] Desktop and mobile screenshots of the changed pages show white hero text at 4.5:1 or better — evidence: Playwright measurement at 1280 and 375 with the text hidden: worst hero text contrast 5.8:1 (/donde-alojarse and /gr-92 on mobile), 7.8:1 or better on desktop (2026-12-17)

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created
- [2026-12-17] Started
- [2026-12-17] Guide heroes added and collection detail heroes taken from the collection's own beaches
- [2026-12-17] Completed