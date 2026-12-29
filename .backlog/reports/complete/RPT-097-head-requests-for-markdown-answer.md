---
id: RPT-097
title: HEAD requests for markdown answer 406 while GET answers 200
type: bug
severity: low
status: triaged
created: 2026-12-29
triaged: 2026-12-29
task-id: TSK-224
---

## Summary

`HEAD` with `Accept: text/markdown` answers `406` on pages where the same `GET` answers `200 text/markdown`. A client that checks a URL with `HEAD` before reading it concludes that the markdown copy does not exist, although the HTML response advertises it in its `Link` header.

## Evidence (main @ 6362fae)

- `src/server.ts:74-77`: the markdown branch, which also rewrites `Accept` to HTML for the router, runs only when `isCacheableRequest(request)` is true.
- `src/lib/html-cache.ts:27-28`: `isCacheableRequest` returns false for every method except `GET`, so a `HEAD` reaches the router with `Accept: text/markdown`.
- `src/lib/markdown-negotiation.ts`, comment on `asHtmlRequest`: "The router answers 406 unless HTML is acceptable".
- `docs/architecture.md`, "Markdown for agents": requests whose `Accept` prefers `text/markdown` get markdown. It names no method exception.

The canonical redirect at `src/server.ts:52-53` uses the same check: `GET /en/` answers `301`, `HEAD /en/` answers `307` from the router.

## Reproduction

```sh
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' -H 'Accept: text/markdown' https://www.playasmurcia.com/municipios
curl -s -I -o /dev/null -w '%{http_code} %{content_type}\n' -H 'Accept: text/markdown' https://www.playasmurcia.com/municipios
```

Observed on production (2026-12-29):

```
200 text/markdown; charset=utf-8
406 application/json
```

Same result for `/`, `/explorar`, `/playas/cala-cortina` and `/en/beaches/cala-cortina`. A `HEAD` without that `Accept` header answers `200 text/html`.

Expected: `HEAD` answers with the status and content type of the `GET`.
