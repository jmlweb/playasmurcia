---
id: LRN-058
title: validate-beaches.js reads data/ relative to cwd, so tests can run it on a temp copy
status: active
tags: [testing, data-validation, ci]
task: TSK-199
created: 2026-11-29
---

`scripts/validate-beaches.js` reads every input with cwd-relative paths (`./data/beaches.json`, `./data/zones.json`, ...). A Vitest test can copy `data/` into a `mkdtemp` directory, corrupt the copy and spawn `node <repo>/scripts/validate-beaches.js` with `cwd` set to that directory. This exercises the exact CI command against bad data without touching the tracked JSON (see `src/lib/ci-data-validation.test.ts`).

Also: `scripts/migrate-to-database.ts` targets Turso whenever `NODE_ENV=production`, ignoring `DATABASE_URL`. A shell that exports `NODE_ENV=production` makes the local seed fail with `URL_INVALID: The URL 'undefined'`; run it with `env -u NODE_ENV`.
