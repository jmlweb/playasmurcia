---
id: LRN-061
title: Server-function handlers that lazy-import modules need vi.waitFor before advancing fake timers
status: active
tags: [testing, vitest, tanstack-start]
task: TSK-201
created: 2026-12-05
---

Handlers such as `fetchCoastToday` (`src/features/home/use-coast-today.ts`) `await import(...)` their dependencies. Those imports resolve after `vi.advanceTimersByTimeAsync` has returned, so a timer that the downstream code sets later never fires. Wait first, for example `await vi.waitFor(() => expect(fetchMock).toHaveBeenCalled())`, and then advance. To call the bare handler in a test, mock `@tanstack/react-start` with `createServerFn: () => ({ handler: (fn) => fn })`.

Local gates also break when the shell exports `NODE_ENV=production`: React tests fail with `React.act is not a function`, and `scripts/migrate-to-database.ts` reads `TURSO_DATABASE_URL`. Unset `NODE_ENV` and seed with `DATABASE_URL=file:./local.db`, as CI does.
