---
id: TSK-208
title: Dónde alojarse page comparing coastal bases
status: complete
priority: P2
tags: [feature, planning, editorial]
created: 2026-12-16
source: manual
depends-on: []
started: 2026-12-16
completed: 2026-12-16
---

# Dónde alojarse page comparing coastal bases

## Description

Visitors need to choose where to base before they choose a hotel. Add a standalone editorial page at `/donde-alojarse` that compares the coastal bases instead of listing accommodation.

- New hand-edited `data/stay-bases.json`: each base groups zone ids from `data/zones.json` and carries a short summary and who it suits.
- `src/lib/stay-bases.ts` counts a profile per base from the beach catalogue and the existing bundled files (lifeguard seasons, train access, municipality facts).
- A quick "which base suits you" list at the top links to the matching bases.
- No outbound booking or affiliate links.

Copy only interprets the counted numbers and geography. No DB change: the JSON is bundled.

## Acceptance Criteria

- [x] /donde-alojarse lists the coastal bases in coast order with a hand-written summary each — evidence: data/stay-bases.json, 10 bases north to south; src/routes/donde-alojarse.tsx (2026-12-16)
- [x] Each base shows counts taken from the beach catalogue: sea, family, calm water, coves, accessible, dog friendly, lifeguard, blue flag, train and tourist-housing beds — evidence: buildBaseProfile in src/lib/stay-bases.ts; BaseCard shows counts, nearest train station and municipality tourist beds (2026-12-16)
- [x] Every zone id in data/stay-bases.json exists in data/zones.json, checked by a test — evidence: src/lib/stay-bases.test.ts: every zone in exactly one base (2026-12-16)
- [x] The page has no outbound booking links and is linked from navbar, footer, home and sitemap — evidence: no external accommodation links in the route; linked from navbar, footer, home section and sitemap (2026-12-16)
- [x] Docs updated: architecture, data-schema, business-rules — evidence: docs/architecture.md, data-schema.md, business-rules.md, development.md (2026-12-16)
- [x] pnpm build, pnpm test and pnpm check pass — evidence: pnpm build exit 0; pnpm test 897 passed; pnpm check clean (2026-12-16)

## Notes

## Learnings

## Progress Log

- [2026-12-16] Created
- [2026-12-16] Started
- [2026-12-16] Built /donde-alojarse. Counts reuse the collection filter functions. Code review fixes applied: sin-coche only for the base with the Cercanias line, train distance from the nearest beach, summaries limited to what tags and counts show.
- [2026-12-16] Completed