---
id: LRN-062
title: NODE_ENV=production in the shell breaks local seeding and React tests
status: active
tags: [testing, database, environment]
task: TSK-202
created: 2026-12-08
---

`scripts/migrate-to-database.ts` picks Turso (`TURSO_DATABASE_URL`) whenever `NODE_ENV === 'production'`, ignoring `DATABASE_URL`, so a shell that exports `NODE_ENV=production` fails seeding with `URL_INVALID: The URL 'undefined'` when no Turso vars are set. The same variable makes Vitest load the production React build, and 234 tests fail with `TypeError: React.act is not a function`.

Before seeding `local.db` and running `pnpm test` locally, run `unset NODE_ENV TURSO_DATABASE_URL TURSO_AUTH_TOKEN` and set `DATABASE_URL=file:./local.db`. This matches the CI steps.
