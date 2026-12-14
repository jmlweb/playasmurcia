---
id: LRN-063
title: Local verification needs NODE_ENV unset and a seeded local.db
status: active
tags: [testing, ci, environment]
task: TSK-204
created: 2026-12-14
---

On the maintainer host the shell exports NODE_ENV=production, which makes React load its production build: every Testing Library test fails with "React.act is not a function". The build's sitemap step and the data-parity tests also need a database. Mirror CI before trusting `pnpm build` / `pnpm test` results locally:

    unset NODE_ENV
    export DATABASE_URL=file:./local.db
    pnpm drizzle-kit push --force && pnpm tsx scripts/migrate-to-database.ts
    pnpm build && pnpm check && pnpm test

`pnpm check` also fails until `pnpm build` has generated `src/routeTree.gen.ts`.
