---
id: TSK-187
title: Cercanías Cartagena line 1 stations near Mar Menor beaches
status: complete
priority: P4
tags: [data, access]
created: 2026-11-08
source: task/TSK-152
depends-on: []
started: 2026-12-08
completed: 2026-12-08
---

# Cercanías Cartagena line 1 stations near Mar Menor beaches

## Description

Add the Renfe Cercanías Cartagena line 1 (Cartagena to Los Nietos, 15 stations per the September 2025 map) to the access copy of Los Nietos and nearby beaches; compute frequency from the Renfe GTFS at data.renfe.com before stating it.

## Acceptance Criteria

- [x] Stations and line cited to Renfe — evidence: pnpm vitest run src/features/beaches/train-access-notice.test.tsx → the note names the station and line, says 15 stations and links the Renfe map (September 2025) and the Renfe open timetable; manual: screenshot on /playas/playa-los-nietos (2026-12-08) (2026-12-08)
- [x] Frequency stated only from GTFS — evidence: pnpm tsx scripts/cercanias-cartagena-timetable.ts <GTFS dir> → 15 stations, 33 minutes, 22 trains each way on working days, 14 on Saturdays, 13 on Sundays, feed 2026-12-08 to 2027-01-06; data/train-access.json holds exactly those figures and the note shows the feed dates (2026-12-08) (2026-12-08)

## Notes

## Learnings

## Progress Log

- [2026-11-08] Created
- [2026-12-08] Started
- [2026-12-08] The note is a bundled notice in the Cómo llegar section (data/train-access.json), not an edit of the access field, so no production migration is needed. Beaches: Los Nietos (684) and Islas Menores (530), the only ones within 2.5 km of a station.
- [2026-12-08] Completed