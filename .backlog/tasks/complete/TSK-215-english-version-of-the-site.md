---
id: TSK-215
title: English version of the site under /en/
status: complete
priority: P2
tags: [i18n, seo]
created: 2026-12-17
source: manual
depends-on: []
started: 2026-12-17
completed: 2026-12-18
---

# English version of the site under /en/

## Description

Serve a full English version for foreign visitors and English-language search.

Approach (approved 2026-12-17): subfolder `/en/` on www.playasmurcia.com instead of subdomains, with translated path words, `hreflang` annotations and a visible language switch. No `Accept-Language` redirect: Googlebot sends no such header, and the HTML edge cache stays keyed by URL only. Spanish URLs do not change.

Internal routes stay Spanish; the TanStack Router `rewrite` option maps `/en/beaches/x` to `/playas/x` on input and back on output. Interface text moves to typed message modules under `src/i18n/messages/`. Editorial text is translated into `data/translations/en/` and overlaid at read time; no database schema change.

Work happens on branch `feat/english-version` because every push to `main` deploys.

## Acceptance Criteria

- [x] src/i18n locale and path layer with router rewrite; /en/beaches, /en/municipalities, /en/collections, /en/explore, /en/when-to-go, /en/where-to-stay and /en/gr-92 render with html lang=en — evidence: curl of the 8 English page types on pnpm dev → 200 with html lang=en (2026-12-17)
- [x] Mixed forms such as /en/playas/x answer 301 and HTML cache keys are separate per language — evidence: curl /en/playas/cala-cortina and /en/explore/ → 301; html-cache.test.ts English keys pass (2026-12-17)
- [x] Canonical, hreflang es/en/x-default, og:locale, JSON-LD inLanguage and sitemap alternates on every page — evidence: curl /en/beaches/cala-cortina → canonical, 3 hreflang, og:locale en_GB, inLanguage en; sitemap-routes.test.ts pass (2026-12-17)
- [x] Language switch in navbar and footer — evidence: manual: switch seen in navbar and footer screenshots; site-footer.test.tsx pass (2026-12-17)
- [x] All interface text in typed es/en message modules; Spanish output unchanged — evidence: leftover-Spanish scan of 14 English pages → proper names only; existing Spanish tests pass unedited (2026-12-17)
- [x] Editorial translations in data/translations/en/ with source hashes; pnpm test fails on missing or stale entries; scripts/check-translations.ts documented — evidence: pnpm check:translations → complete and up to date; translations.test.ts pass (2026-12-17)
- [x] Ask and WebMCP work in English — evidence: pnpm test → ask and webmcp English unit tests pass; not exercised against the live model (2026-12-17)
- [x] Docs and AGENTS.md updated — evidence: docs/architecture.md, data-schema.md, development.md, business-rules.md and AGENTS.md updated in commits 9c2e3b7 and c8d1531 (2026-12-17)
- [x] pnpm build, pnpm test and pnpm check pass; English pages verified visually — evidence: pnpm build, pnpm test (1240 pass), pnpm check → pass; screenshots desktop and mobile of 5 pages (2026-12-17)

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created
- [2026-12-17] Started
- [2026-12-17] English version complete on branch feat/english-version (tip e07400b); not merged, not pushed.
- [2026-12-17] Done: locale and URL layer, 301s, hreflang and sitemap, language switch, es/en message modules for every area, 11 overlay files in data/translations/en/, ask and WebMCP in English, docs.
- [2026-12-17] code-reviewer on main...feat/english-version: no Critical or Must Fix; two low findings fixed (trailing slash 301 on English URLs, locale validators tolerate missing input).
- [2026-12-17] Open: merge to main awaits the user. No end-to-end SSR test guards the first-URL locale lock in src/router.tsx against a router upgrade.
- [2026-12-18] Completed