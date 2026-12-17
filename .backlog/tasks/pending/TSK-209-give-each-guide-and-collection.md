---
id: TSK-209
title: Give each guide and collection page its own hero photo
status: pending
priority: P2
tags: [styling, images]
created: 2026-12-17
source: report/RPT-090
depends-on: []
---

# Give each guide and collection page its own hero photo

## Description

hero-municipios is the hero of /municipios, /cuando-ir, /donde-alojarse and /gr-92, and hero-colecciones is the hero of /colecciones and every /colecciones/$slug. The guidelines forbid reusing a hero on an index and its detail pages. See .backlog/reports/complete/RPT-090-ui-review-2026-12-17-all-sections.md for the full directive.

## Acceptance Criteria

- [ ] /cuando-ir, /donde-alojarse and /gr-92 each open on a different hero photo, none shared with /municipios
- [ ] Each /colecciones/$slug hero uses a photo of one of its own beaches with pictureQualityScore 3, falling back to hero-colecciones only when none exists
- [ ] New hero files are optimized and synced to R2, and documented where the existing heroes are
- [ ] Desktop and mobile screenshots of the changed pages show white hero text at 4.5:1 or better

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created