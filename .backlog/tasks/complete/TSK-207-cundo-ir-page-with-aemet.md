---
id: TSK-207
title: Cuándo ir page with AEMET climate normals
status: complete
priority: P2
tags: [feature, planning, data]
created: 2026-12-16
source: manual
depends-on: []
started: 2026-12-16
completed: 2026-12-16
---

# Cuándo ir page with AEMET climate normals

## Description

Visitors planning a trip ask when to come before they ask which beach. Add a standalone editorial page at `/cuando-ir`, in the style of `/gr-92`, that answers it month by month.

- New `data/climate-normals.json` (AEMET climate normals for coastal stations: mean daily maximum and minimum, rain days, sun hours), written by the retained script `scripts/fetch-climate-normals.ts`.
- Sea temperature from the existing `data/sea-temperature-normals.json`.
- Beaches with lifeguard per month, derived from the period strings in `data/lifeguard-seasons.json`.
- Four season blocks whose statements come from the table, a Mar Menor note (normals exclude the lagoon, jellyfish risk, link to the IEO-CSIC report card) and a sources paragraph.

Every number comes from a sourced data file. No DB change: the JSON is bundled.

## Acceptance Criteria

- [x] /cuando-ir renders a 12-month table with air max and min, rain days, sun hours, sea temperature and beaches with lifeguard — evidence: src/routes/cuando-ir.tsx renders MonthTable; screenshots desktop and mobile (2026-12-16)
- [x] data/climate-normals.json is written by scripts/fetch-climate-normals.ts from AEMET normals and names its source and period — evidence: data/climate-normals.json written by scripts/fetch-climate-normals.ts, period 1991-2020 read from AEMET metadata (2026-12-16)
- [x] Lifeguard months are derived from data/lifeguard-seasons.json by a tested parser — evidence: lifeguardMonths in src/lib/lifeguard-season.ts, covered by lifeguard-season.test.ts (2026-12-16)
- [x] The page is linked from navbar, footer, home and sitemap — evidence: navbar.tsx, site-footer.tsx, features/home/planning-section.tsx, generate-sitemap.ts (2026-12-16)
- [x] Docs updated: architecture, data-schema, business-rules, development — evidence: docs/architecture.md, data-schema.md, business-rules.md, development.md (2026-12-16)
- [x] pnpm build, pnpm test and pnpm check pass — evidence: pnpm build exit 0; pnpm test 897 passed; pnpm check clean (2026-12-16)

## Notes

## Learnings

## Progress Log

- [2026-12-16] Created
- [2026-12-16] Started
- [2026-12-16] Built /cuando-ir. Only San Javier Aeropuerto and Cartagena have AEMET normals; Aguilas returns empty values. Code review fixes applied: autumn lifeguard sentence, station names in rain and sun headers, crowd claims removed.
- [2026-12-16] Completed