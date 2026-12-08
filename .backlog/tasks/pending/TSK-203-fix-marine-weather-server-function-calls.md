---
id: TSK-203
title: Fix: Marine-weather server function calls Open-Meteo without a timeout
status: pending
priority: P4
tags: []
created: 2026-12-08
source: report/RPT-086
depends-on: []
---

# Fix: Marine-weather server function calls Open-Meteo without a timeout

## Description

### Context

From `.backlog/reports/complete/RPT-086-marine-weather-server-function-calls-open-meteo.md`.

`fetchMarineWeatherFn` (`src/features/beaches/use-beach-waves.ts:6-17`) returns `fetchMarineWeather` unwrapped, and `fetchMarineWeather` fetches Open-Meteo with no timeout (`src/lib/open-meteo.ts:515`). Every other caller wraps upstream clients in `withTimeout` (`src/lib/beach-forecast.ts:28-42`, `:91`; `src/features/beaches/use-beach-status.ts:38`).

### Approach

Import `withTimeout` lazily from `@/lib/beach-forecast` like `use-beach-status.ts:34-38`, and return `withTimeout(fetchMarineWeather(...)).catch(() => null)`. Test with fake timers (LRN-060).

## Acceptance Criteria

- [ ] fetchMarineWeatherFn in src/features/beaches/use-beach-waves.ts wraps fetchMarineWeather in withTimeout and resolves to null on timeout or error
- [ ] A unit test with a never-resolving fetchMarineWeather mock and fake timers shows the server function settles after the timeout
- [ ] pnpm build, pnpm test and pnpm check pass

## Notes

## Learnings

## Progress Log

- [2026-12-08] Created