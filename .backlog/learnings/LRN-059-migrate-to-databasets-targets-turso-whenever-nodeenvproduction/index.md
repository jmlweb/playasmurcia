---
id: LRN-059
title: migrate-to-database.ts targets Turso whenever NODE_ENV=production
status: active
tags: [database, migration, testing]
task: TSK-200
created: 2026-12-02
---

`scripts/migrate-to-database.ts` picks its database from `NODE_ENV`, not from `DATABASE_URL`: with `NODE_ENV=production` it ignores `DATABASE_URL=file:./local.db` and connects to `TURSO_DATABASE_URL`. A shell that exports `NODE_ENV=production` (seen on the hustle host) makes the local seed fail with `URL_INVALID: The URL 'undefined'` when Turso vars are unset, or would clear and reseed production when they are set.

To seed the local test DB the way CI does, run `unset NODE_ENV` first, then `DATABASE_URL=file:./local.db pnpm drizzle-kit push --force && pnpm tsx scripts/migrate-to-database.ts`. Without the seeded DB, a fresh clone shows over 200 failing tests and a sitemap error ("no such table: beaches") that have nothing to do with the change under test.
