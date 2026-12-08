---
id: TSK-197
title: Paginate or collapse long municipality pages
status: complete
priority: P4
tags: [ui, listing, performance]
created: 2026-11-09
source: report/RPT-081
depends-on: []
started: 2026-12-08
completed: 2026-12-08
---

# Paginate or collapse long municipality pages

## Description

Municipality pages render every beach grouped by zone on one page: Cartagena is 69 cards and about 31,000 CSS px tall on a 375 px phone. Options: collapse zones after the first few cards with a 'ver las N playas' control, add a zone index with anchor links at the top, or paginate like the explorer. Follow docs/ui-guidelines.md and verify with scripts/screenshot.ts on desktop and mobile. Source: .backlog/reports/complete/RPT-081-full-site-review-2026-11-09-findings.md.

## Acceptance Criteria

- [x] Cartagena on a phone needs far less scrolling to reach any zone — evidence: manual: Playwright at 375x812 on /municipios/cartagena → document height 18,576 px folded against 32,107 px with every zone open; zones of 6+ beaches show 3 cards plus a disclosure (2026-12-08) (2026-12-08)
- [x] Every beach stays reachable without JavaScript — evidence: manual: Playwright with javaScriptEnabled false → the 4 zone disclosures open by clicking their summary and all cards show; pnpm vitest run src/features/listing/zone-sections.test.tsx → folded beaches stay in the document (2026-12-08) (2026-12-08)
- [x] Screenshots desktop and mobile attached to the task — evidence: manual: pnpm tsx scripts/screenshot.ts /municipios/cartagena desktop + --mobile, --full-page and at #zona-calblanque, reviewed; screenshots are not committed, as in earlier tasks (2026-12-08) (2026-12-08)

## Notes

## Learnings

## Progress Log

- [2026-11-09] Created
- [2026-12-08] Started
- [2026-12-08] Completed