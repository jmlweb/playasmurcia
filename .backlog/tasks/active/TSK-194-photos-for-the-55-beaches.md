---
id: TSK-194
title: Photos for the 55 beaches that still have none
status: blocked
priority: P3
tags: [data, photos]
created: 2026-11-09
source: report/RPT-081
depends-on: []
started: 2026-11-20
blocked-by: Open-licence sources are exhausted (Openverse/Flickr CC and Commons geosearch on 2026-12-17 yielded 1 usable photo, El Rihuete). The other 54 beaches need own photos or written reuse permission from ITREM or the municipal tourism offices, which a person must obtain
---

# Photos for the 55 beaches that still have none

## Description

55 of 193 beaches (28%) have no picture and render the placeholder card; TSK-142 (Wikimedia pipeline) only gained two. Try other licence-compatible sources (ITREM sheets, municipal tourism sites with permission, Geograph, Flickr CC, own photos) following docs/photo-sourcing-guide.md. Source: .backlog/reports/complete/RPT-081-full-site-review-2026-11-09-findings.md.

## Acceptance Criteria

- [ ] Count of beaches without pictures reported before and after
- [ ] Only licence-compatible images, with credits in data/picture-credits.json
- [ ] pnpm score:picture-quality re-run and pictures synced to R2

## Notes

## Learnings

- LRN-052: Picture tasks need R2 originals and credentials, not a fresh clone
## Progress Log

- [2026-11-09] Created
- [2026-11-20] Started
- [2026-11-20] Before count: 55 of 193 beaches have no pictures (Cartagena 27, Águilas 14, Mazarrón 7, Lorca 3, San Javier 4) — jq over data/beaches.json (2026-11-20). No after count: no pictures were added
- [2026-11-20] Blocked: Needs a human with R2 access and photo licences: public/pictures is empty in a fresh clone (originals live only in R2), so pnpm score:picture-quality has no files to score; pnpm sync:pictures needs R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and rclone; non-Wikimedia sources (ITREM, municipal sites) need reuse permission obtained by a person; TSK-142 already used up Wikimedia Commons
- [2026-12-16] Unblocked
- [2026-12-16] Open-licence search (2026-12-17): Openverse text search (Flickr CC and Commons, licences by, by-sa, cc0, pdm) for all 55 beaches gave 6 with candidates; Commons geosearch within 600 m gave 38. After viewing the candidates only one photo verifiably shows its beach at 600 px or more on the short side: El Rihuete (581), Commons file "Puert De Mazarron - panoramio - Aleksandras Gurejeva….jpg", CC BY 3.0, geotagged 78 m from the beach. Added locally as wm-geo-581.jpg with its credit; optimized and scored (0 to 3).
- [2026-12-16] Rejected: Las Moreras (4894) Flickr CC BY 2.0 photo is the right place but only 1024x576, under the 600 px rule; El Carmolí and Las Amoladeras hits are the volcano and museum pieces, not the beaches; Mapillary frames are road views; the rest are nearby coves or views that cannot be tied to the beach. Geograph does not cover Spain. Flickr and Mapillary APIs need keys, so Flickr was reached through Openverse only.
- [2026-12-16] After count once uploaded: 54 of 193 without pictures.
- [2026-12-16] Blocked: Open-licence sources are exhausted (Openverse/Flickr CC and Commons geosearch on 2026-12-17 yielded 1 usable photo, El Rihuete). The other 54 beaches need own photos or written reuse permission from ITREM or the municipal tourism offices, which a person must obtain