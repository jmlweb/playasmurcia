---
id: TSK-222
title: Fix: Cached markdown pages show the first caller's query string as their URL
status: pending
priority: P3
tags: [bug, cache, markdown]
created: 2026-12-29
source: report/RPT-095
depends-on: []
---

# Fix: Cached markdown pages show the first caller's query string as their URL

## Description

### Scope

`toMarkdownResponse` and `createMarkdownSink` should receive a page URL without the parameters the cache key drops. Two ways to do it: the canonical URL of the page, or the request URL with only the route's known parameters. The second keeps `?page=2` in listings, whose markdown does differ. Relative links are resolved against this URL, so they must stay correct.

Source report: `.backlog/reports/complete/RPT-095-cached-markdown-pages-show-the.md`

### Summary

Markdown pages are cached under a key without unknown query parameters, but their front matter embeds the full URL of the request that filled the cache. Every later reader of the page gets the first caller's query string in `url:` for up to an hour.

### Evidence (main @ 6362fae)

- `src/lib/html-cache.ts:97-99`: `htmlCacheKey` keeps only the parameters the route validates, so `/municipios?note=x` and `/municipios` share one entry (TSK-195, intended).
- `src/server.ts:107-110`: the markdown is built with the raw `request.url`.
- `src/lib/html-to-markdown.ts:392`: `finish()` writes that URL into the front matter as `url: "<pageUrl>"`.

The HTML pages do not have this problem: their canonical link comes from `canonicalUrl`, which drops the query.

### Impact

- Tracking parameters (`utm_*`, `fbclid`) of one visitor are given to others as the page address, and agents cite it.
- Any caller can choose text that other agents then read inside the front matter. It is limited to one percent-encoded URL, and an entry already in the cache is not replaced.

### Reproduction

A script in Node called the real `withHtmlCache` (variant `markdown`) and `toMarkdownResponse` in the order `src/server.ts` does, with an in-memory `Cache` and a stub `HTMLRewriter`. It requested these two URLs in order:

1. `https://www.playasmurcia.com/municipios?note=text-from-another-visitor`
2. `https://www.playasmurcia.com/municipios`

Observed for the second request (2026-12-29):

```
url: "https://www.playasmurcia.com/municipios?note=text-from-another-visitor"
```

Cache entries: one, `https://playasmurcia.cache/markdown/v1/municipios`.

Expected: `url: "https://www.playasmurcia.com/municipios"`.

Not tried on production, because it would write the parameter into the shared cache.

## Acceptance Criteria

- [ ] Two markdown requests that differ only in unknown query parameters return the same url in the front matter, without those parameters, whichever comes first
- [ ] Parameters the route validates, such as page, still give each variant its own correct url and links
- [ ] A regression test sends the request with the unknown parameter first, then the bare URL, and fails before the fix
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2026-12-29] Created