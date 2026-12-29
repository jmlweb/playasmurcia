---
id: RPT-095
title: Cached markdown pages show the first caller's query string as their URL
type: bug
severity: medium
status: triaged
created: 2026-12-29
triaged: 2026-12-29
task-id: TSK-222
---

## Summary

Markdown pages are cached under a key without unknown query parameters, but their front matter embeds the full URL of the request that filled the cache. Every later reader of the page gets the first caller's query string in `url:` for up to an hour.

## Evidence (main @ 6362fae)

- `src/lib/html-cache.ts:97-99`: `htmlCacheKey` keeps only the parameters the route validates, so `/municipios?note=x` and `/municipios` share one entry (TSK-195, intended).
- `src/server.ts:107-110`: the markdown is built with the raw `request.url`.
- `src/lib/html-to-markdown.ts:392`: `finish()` writes that URL into the front matter as `url: "<pageUrl>"`.

The HTML pages do not have this problem: their canonical link comes from `canonicalUrl`, which drops the query.

## Impact

- Tracking parameters (`utm_*`, `fbclid`) of one visitor are given to others as the page address, and agents cite it.
- Any caller can choose text that other agents then read inside the front matter. It is limited to one percent-encoded URL, and an entry already in the cache is not replaced.

## Reproduction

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
