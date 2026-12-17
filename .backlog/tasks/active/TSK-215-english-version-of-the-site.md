---
id: TSK-215
title: English version of the site under /en/
status: active
priority: P2
tags: [i18n, seo]
created: 2026-12-17
source: manual
depends-on: []
started: 2026-12-17
---

# English version of the site under /en/

## Description

Serve a full English version for foreign visitors and English-language search.

Approach (approved 2026-12-17): subfolder `/en/` on www.playasmurcia.com instead of subdomains, with translated path words, `hreflang` annotations and a visible language switch. No `Accept-Language` redirect: Googlebot sends no such header, and the HTML edge cache stays keyed by URL only. Spanish URLs do not change.

Internal routes stay Spanish; the TanStack Router `rewrite` option maps `/en/beaches/x` to `/playas/x` on input and back on output. Interface text moves to typed message modules under `src/i18n/messages/`. Editorial text is translated into `data/translations/en/` and overlaid at read time; no database schema change.

Work happens on branch `feat/english-version` because every push to `main` deploys.

## Acceptance Criteria

- [ ] src/i18n locale and path layer with router rewrite; /en/beaches, /en/municipalities, /en/collections, /en/explore, /en/when-to-go, /en/where-to-stay and /en/gr-92 render with html lang=en
- [ ] Mixed forms such as /en/playas/x answer 301 and HTML cache keys are separate per language
- [ ] Canonical, hreflang es/en/x-default, og:locale, JSON-LD inLanguage and sitemap alternates on every page
- [ ] Language switch in navbar and footer
- [ ] All interface text in typed es/en message modules; Spanish output unchanged
- [ ] Editorial translations in data/translations/en/ with source hashes; pnpm test fails on missing or stale entries; scripts/check-translations.ts documented
- [ ] Ask and WebMCP work in English
- [ ] Docs and AGENTS.md updated
- [ ] pnpm build, pnpm test and pnpm check pass; English pages verified visually

## Notes

## Learnings

## Progress Log

- [2026-12-17] Created
- [2026-12-17] Started