---
id: TSK-188
title: Lifeguard season per beach from the COPLA 2025 BORM annex
status: complete
priority: P4
tags: [data, beach-status]
created: 2026-11-08
source: task/TSK-152
depends-on: []
started: 2026-12-16
completed: 2026-12-16
---

# Lifeguard season per beach from the COPLA 2025 BORM annex

## Description

Store the per-beach lifeguard periods and hours from BORM 156 (9-07-2025, anuncio 3346) and show them on the beach page; check the BORM of July 2026 for the 2026 operativo first.

## Acceptance Criteria

- [x] Season and hours stored per beach with the BORM year — evidence: data/lifeguard-seasons.json: 79 beach codes with periods and hours, year 2026 (annex modified 24-06-2026, not the BORM, which never published it); vitest run src/lib/lifeguard-season.test.ts → pass (2026-12-16)
- [x] Shown next to the lifeguard fact — evidence: Horario de socorrismo en 2026 fact under Socorrista en temporada in PracticalInfoCard; component tests pass; manual: Playwright screenshots of /playas/playa-san-gines at 1280 and 375 px; pnpm build, pnpm test (842 passed), pnpm check → exit 0 (2026-12-16)
- [x] 2026 annex checked — evidence: manual: BORM search (services/buscador) for Plan COPLA, Operativo 2026 and vigilancia y rescate en playas, 1 June to 31 October 2026 → no annex anuncio; only the eight municipal convenios (BORM 255, 4-11-2026, anuncios 5383-5386; BORM 257, 6-11-2026, anuncios 5436-5439), which cite the operativo approved by the Consejo de Gobierno on 4 June 2026 and modified on 12 June. The 2026 annexes exist but were not published in the BORM by 2026-12-08 (2026-12-08) (2026-12-08)

## Notes

## Learnings

## Progress Log

- [2026-11-08] Created
- [2026-12-08] The 2025 annex (BORM 156, anuncio 3346) parses to about 120 beach entries in six layouts: Águilas by season, Cartagena and Mazarrón with dates inside each Servicio line and several posts per beach, San Javier with municipality-wide hours by season, Los Alcázares by risk season, San Pedro del Pinatar by season with surveilled stretches, plus inland bathing sites to skip. La Unión is absent in 2025; Los Alcázares and La Unión both have 2026 convenios.
- [2026-12-08] Blocked: Needs the 2026 Anexo I of the Plan COPLA, which a person must download with a browser: it is not in the BORM, and transparencia.carm.es (folders Consejo_Gobierno/2026-06-04 and 2026-06-12) and 112rmurcia.es/index.php/plan-copla sit behind a captcha. Storing the 2025 hours instead would publish lifeguard times two seasons old by summer 2027 while the current annex exists. With the PDF in hand the per-beach data and the beach-page line can be done
- [2026-12-16] Unblocked
- [2026-12-16] Started
- [2026-12-16] Transcribed the 2026 Anexo I (Consejo de Gobierno, modified 24 June 2026) from the PDF supplied by the user into data/lifeguard-seasons.json and showed it on the beach page. Stored but hidden: Playa de La Chapineta (580), which the annex lists while lifeguard is false.
- [2026-12-16] Completed