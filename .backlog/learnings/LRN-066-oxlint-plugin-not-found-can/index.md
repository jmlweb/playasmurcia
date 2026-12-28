---
id: LRN-066
title: Oxlint plugin not found can mean pnpm hoisted links point into a deleted worktree
status: active
tags: [tooling, lint, pnpm, worktree]
task: 
created: 2026-12-28
---

## Context

On 2026-12-28 `pnpm lint` and `pnpm check` failed in the main checkout with `Failed to load JS plugin: @jmlweb/oxlint-config-base/plugin` and `Cannot find module`. CI passed on the same commit, and the same package version loaded in another project.

## Insight

Oxlint resolves a bare plugin specifier from its own location inside `node_modules/.pnpm`, not from the project root. A plugin that belongs to a transitive dependency is found only through the hoisted links in `node_modules/.pnpm/node_modules`. In the main checkout, 371 of the 421 links checked were dangling, all pointing into `.claude/worktrees/agent-aa5d53953ff2a7f71`, a deleted worktree. The published package was fine.

What rewrote the links is not proven. The likely cause is a `pnpm install` run from that agent worktree while it shared the `node_modules` of the main checkout.

## Application

When a tool reports `Cannot find module` locally but CI passes, look for dangling links before changing config or versions:

```bash
find node_modules/.pnpm/node_modules -maxdepth 2 -type l ! -exec test -e {} \; -print | wc -l
```

If the count is not 0, stop any dev server, run `trash node_modules`, then `pnpm install --frozen-lockfile` and `pnpm check`. This fixed it. Give each worktree its own `node_modules`; do not link it to the main checkout.
