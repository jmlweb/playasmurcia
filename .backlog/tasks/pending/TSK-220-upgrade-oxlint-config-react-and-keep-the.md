---
id: TSK-220
title: Upgrade oxlint-config-react and keep the enum ban in tsconfig
status: pending
priority: P4
tags: [tooling, lint, typescript, dependencies]
created: 2026-12-28
source: manual
depends-on: []
---

# Upgrade oxlint-config-react and keep the enum ban in tsconfig

## Description

https://github.com/jmlweb/tooling/pull/335 removes the `jmlweb/no-enum` rule, its JS plugin and the `./plugin` export from `@jmlweb/oxlint-config-base`. The enum ban moves to the compiler through `erasableSyntaxOnly` in `@jmlweb/tsconfig-base`. This project does not use that tsconfig, so it loses the ban on upgrade unless the flag is added to its own `tsconfig.json`.

**Waits on the npm publish.** On 2026-12-28 the PR was merged, but npm still served `@jmlweb/oxlint-config-react` 0.1.2. Check with `npm view @jmlweb/oxlint-config-react version dependencies`.

Notes:

- `erasableSyntaxOnly` needs TypeScript 5.8 or later. It also rejects namespaces with runtime code and constructor parameter properties.
- `oxlint.config.ts` has no `jmlweb/no-enum` override to remove.
- Lint works today with 0.1.2, so this is not urgent.

## Acceptance Criteria

- [ ] @jmlweb/oxlint-config-react is upgraded to a published version that depends on @jmlweb/oxlint-config-base 0.2.0 or later
- [ ] tsconfig.json sets erasableSyntaxOnly to true and tsc --noEmit passes
- [ ] A temporary enum in src/ makes tsc --noEmit fail, and is removed afterwards
- [ ] pnpm exec oxlint src/ loads the config and reports no errors
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2026-12-28] Created