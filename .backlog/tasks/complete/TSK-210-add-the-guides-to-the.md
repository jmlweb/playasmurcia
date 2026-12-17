---
id: TSK-210
title: Add the guides to the navigation bar
status: complete
priority: P3
tags: [styling, navigation]
created: 2026-12-17
source: report/RPT-090
depends-on: []
started: 2026-12-17
completed: 2026-12-17
---

# Add the guides to the navigation bar

## Description

/cuando-ir, /donde-alojarse and /gr-92 are reachable only from the footer and the last homepage section. See .backlog/reports/complete/RPT-090-ui-review-2026-12-17-all-sections.md for the full directive.

## Acceptance Criteria

- [x] The navbar has one Guías entry that opens the three guides, on desktop and in the mobile panel — evidence: NavDropdown and MobileDropdown in src/components/layout/navbar.tsx now take a section and children; Guías lists /cuando-ir, /donde-alojarse and /gr-92. Playwright screenshots at 1280, 768, 640 and 375 (2026-12-17)
- [x] The entry shows the active state on the three guide routes — evidence: navbar.test.tsx: marks the guides trigger on the three routes and leaves it unmarked on /colecciones (2026-12-17)
- [x] Keyboard and Esc behaviour match the Colecciones popover — evidence: Same Popover component. Playwright: Esc closes the popover and returns focus to the trigger, Tab walks the links, for both Guías and Colecciones (2026-12-17)
- [x] DESIGN.md Navigation section lists the new entry — evidence: DESIGN.md Navigation: Links, Guías popover and Mobile bullets (2026-12-17)

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created
- [2026-12-17] Started
- [2026-12-17] Guías entry added; brand shows only the wave mark between sm and md so five links fit
- [2026-12-17] Completed