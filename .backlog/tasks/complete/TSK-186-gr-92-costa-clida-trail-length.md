---
id: TSK-186
title: GR-92 Costa Cálida trail: length and stages copy
status: complete
priority: P4
tags: [content, data]
created: 2026-11-08
source: task/TSK-152
depends-on: []
started: 2026-12-08
completed: 2026-12-08
---

# GR-92 Costa Cálida trail: length and stages copy

## Description

Publish the GR-92 as about 180 km in 9 stages from El Mojón to Cala Cerrada, attributing the stage split to Natursport via the ITREM guide PTMDOC_1_1432016.pdf. Never use the unsourced 163 km figure.

## Acceptance Criteria

- [x] Length and stages cited to the ITREM guide — evidence: manual: Playwright screenshots of /gr-92 desktop + mobile show casi 180 km, the 9 stages and the citation to the ITREM guide with Natursport credited for the stage split; pnpm vitest run src/lib/gr92.test.ts → nine stages adding up to 179.55 km and no 163 anywhere (2026-12-08) (2026-12-08)
- [x] Beaches on the route link to the trail copy — evidence: pnpm vitest run src/features/beaches/gr92-notice.test.tsx → the Portmán notice links /gr-92; manual: screenshot of the notice on /playas/playa-de-portman. Six beaches the guide names as stage points carry it (2026-12-08) (2026-12-08)

## Notes

## Learnings

## Progress Log

- [2026-11-08] Created
- [2026-12-08] Started
- [2026-12-08] Scope decision: only the six beaches or localities the ITREM guide names as stage points get the notice; the guide is the only source for the route, so no other beach is linked. New route /gr-92, in the sitemap and the footer.
- [2026-12-08] Completed