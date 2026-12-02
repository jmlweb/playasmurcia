---
id: RPT-084
title: COPLA batch flag fetch has no timeout, so a hung 112 feed stalls card flags and the home coast strip
type: bug
severity: medium
status: triaged
created: 2026-12-02
triaged: 2026-12-02
task-id: TSK-201
---

## Summary

`fetchAndCacheEntries` in `src/lib/beach-status-112.ts:283` calls `fetch(COPLA_URL)` with no timeout or abort signal. The batch callers `getBatchBeachFlags` (`src/lib/beach-status-112.ts:334`) and `getTodayBeachFlags` (`src/lib/beach-status-112.ts:371`) wrap the call in `try/catch`, but that only handles a rejection. A request that never settles keeps both functions pending for as long as the upstream holds the connection.

## Inconsistency with the rest of the code

- The single-beach paths already bound the same call with `withTimeout`: `src/features/beaches/use-beach-status.ts:38` and `src/lib/beach-conditions-markdown.ts:138`.
- `src/lib/beach-forecast.ts:28` documents the risk: "The upstream clients have no timeout, and a hung one would stall the caller."
- Card weather uses `AbortSignal.timeout(CARD_FETCH_TIMEOUT_MS)` (`src/lib/open-meteo.ts:285`).
- Only the two batch COPLA callers are unbounded: `src/features/beaches/use-card-flags.ts:21` and `src/features/home/use-coast-today.ts:31`.

## User-facing impact

- Home coast strip: `fetchCoastToday` (`src/features/home/use-coast-today.ts:28-34`) awaits weather and flags in one `Promise.all`. A hung COPLA feed also withholds the already-fetched weather, and the strip stays in `isLoading`.
- `/explorar`: `useCardFlagsState` never settles (`src/routes/explorar/index.tsx:147-148`), so `flagGreenAvailable` stays false (`:165`) and the green-flag filter never becomes available. `keepUnsettledFlagGreen` keeps carrying a shared `flagGreen` param.
- Home featured cards (`src/routes/index.tsx:79-80`): same unsettled state.

## Reproduction

Script outside the repo (`/tmp/repro-copla/run.mts`), run from the repo root with `pnpm tsx /tmp/repro-copla/run.mts`:

```ts
import { getBatchBeachFlags, getTodayBeachFlags } from '<repo>/src/lib/beach-status-112.ts'
globalThis.fetch = (() => new Promise(() => {})) as typeof fetch
const beaches = [{ code: 'x', name: 'Bolnuevo', municipalityName: 'Mazarrón' }]
const settle = (p: Promise<unknown>) => Promise.race([p.then(() => 'resolved'), new Promise((r) => setTimeout(() => r('still pending after 10s'), 10000))])
console.log('getBatchBeachFlags:', await settle(getBatchBeachFlags(beaches)))
console.log('getTodayBeachFlags:', await settle(getTodayBeachFlags(beaches)))
process.exit(0)
```

Observed output (2026-12-02, commit 19d15a4):

```
getBatchBeachFlags: still pending after 10s
getTodayBeachFlags: still pending after 10s
```

## Suggested fix

Bound the COPLA fetch itself, for example `fetch(COPLA_URL, { signal: AbortSignal.timeout(...) })` as `open-meteo.ts` does. Then every caller gets the bound, and the existing `catch` blocks return the empty result.
