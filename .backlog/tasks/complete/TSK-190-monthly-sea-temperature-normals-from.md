---
id: TSK-190
title: Monthly sea temperature normals from Copernicus Marine
status: complete
priority: P4
tags: [data, weather, external-source]
created: 2026-11-08
source: task/TSK-152
depends-on: []
started: 2026-12-16
completed: 2026-12-16
---

# Monthly sea temperature normals from Copernicus Marine

## Description

Compute monthly sea surface temperature normals for the Murcia coast from Copernicus Marine SST_MED_SST_L4_REP_OBSERVATIONS_010_021 (doi 10.48670/moi-00173) with a documented script and show them on the sea pages. Puertos del Estado publishes no such table.

## Acceptance Criteria

- [x] Script retained and documented — evidence: scripts/sea-temperature-normals.py kept; uv run scripts/sea-temperature-normals.py → 65 coastal cells, 12 monthly values, data/sea-temperature-normals.json written; documented in docs/development.md, docs/business-rules.md, docs/data-schema.md and docs/architecture.md (2026-12-16)
- [x] Source and period cited on the page — evidence: SeaTemperatureNormalsCard on /colecciones/mar-mediterraneo states Media de 1991 a 2020 and links the DOI as E.U. Copernicus Marine Service Information; component tests pass; manual: Playwright screenshots at 1280 and 375 px; pnpm build, pnpm test (849 passed), pnpm check → exit 0 (2026-12-16)

## Notes

## Learnings

## Progress Log

- [2026-11-08] Created
- [2026-12-08] Blocked: Needs a Copernicus Marine account: product SST_MED_SST_L4_REP_OBSERVATIONS_010_021 downloads only for a logged-in user (copernicusmarine login, free registration at marine.copernicus.eu), and this machine has neither the copernicusmarine toolbox nor credentials (checked 2026-12-08). With COPERNICUSMARINE_SERVICE_USERNAME and COPERNICUSMARINE_SERVICE_PASSWORD available the script and page can be done
- [2026-12-16] Unblocked
- [2026-12-16] Started
- [2026-12-16] Normals computed for 1991-2020 over the coastal Mediterranean cells and shown on the Mar Mediterráneo collection. The product masks the Mar Menor as land, so that collection shows none.
- [2026-12-16] Completed