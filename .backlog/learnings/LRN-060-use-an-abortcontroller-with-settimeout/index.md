---
id: LRN-060
title: Use an AbortController with setTimeout, not AbortSignal.timeout, when a fetch timeout needs a fake-timer test
status: active
tags: [testing, vitest, fetch, timeout]
task: TSK-201
created: 2026-12-05
---

`AbortSignal.timeout(ms)` runs on Node's internal timer, which `vi.useFakeTimers()` does not replace, so `vi.advanceTimersByTimeAsync` never fires it and a hung-fetch regression test just waits forever. A `new AbortController()` aborted from a plain `setTimeout` (cleared in `finally`) behaves the same in production and fake timers can advance it. See `fetchCoplaXml` in `src/lib/beach-status-112.ts`.

The hung-fetch mock should reject only when its `init.signal` aborts, like the real fetch. Lint (`prefer-promise-reject-errors`) needs an `Error` instance, so reject with `new Error('aborted')` and not `signal.reason`.
