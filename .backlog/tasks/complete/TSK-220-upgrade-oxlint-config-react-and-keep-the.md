---
id: TSK-220
title: Upgrade oxlint-config-react and keep the enum ban in tsconfig
status: complete
priority: P4
tags: [tooling, lint, typescript, dependencies]
created: 2026-12-28
source: manual
depends-on: []
started: 2026-12-28
completed: 2026-12-28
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

- [x] @jmlweb/oxlint-config-react is upgraded to a published version that depends on @jmlweb/oxlint-config-base 0.2.0 or later — evidence: package.json ^0.1.3; pnpm-lock.yaml resolves oxlint-config-base 0.2.0 (2026-12-28)
- [x] tsconfig.json sets erasableSyntaxOnly to true and tsc --noEmit passes — evidence: erasableSyntaxOnly true in tsconfig.json; tsc --noEmit exit 0 (2026-12-28)
- [x] A temporary enum in src/ makes tsc --noEmit fail, and is removed afterwards — evidence: temporary src/enum-probe.ts failed with TS1294; file removed (2026-12-28)
- [x] pnpm exec oxlint src/ loads the config and reports no errors — evidence: oxlint src/: 0 errors, 73 warnings on 333 files, output identical to 0.1.2 (2026-12-28)
- [x] pnpm build, pnpm test and pnpm check pass — evidence: pnpm build, pnpm test and pnpm check all exit 0 (2026-12-28)

## Notes

## Learnings

## Progress Log

- [2026-12-28] Created
- [2026-12-28] Started
- [2026-12-28] Upgraded to 0.1.3. pnpm added both new versions to minimumReleaseAgeExclude because they were less than a day old.
- [2026-12-28] Completed