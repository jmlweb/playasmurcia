import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { CardWeather } from '@/lib/open-meteo'

// The server function is the bare handler, so the test runs it directly
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => ({
    handler: <T>(handler: T) => handler,
  }),
}))

vi.mock('@/lib/db-data/beach-queries', () => ({
  getBeachFlagTargets: async () => [
    { code: '668', name: 'Calabardina', municipalityName: 'Aguilas', sea: 2 },
  ],
  getBeachWeatherTargets: async () => [],
}))

const marMenorWeather: CardWeather = {
  temp: 24,
  icon: 'sun',
  observedAt: '2026-07-15T11:15',
}

vi.mock('@/lib/open-meteo', () => ({
  fetchBatchCardWeather: async () => new Map([['668', marMenorWeather]]),
}))

const { fetchCoastToday } = await import('./use-coast-today')

// Like the real fetch, it never settles on its own and rejects only on abort
const hangingFetch = vi.fn(
  (_url: string, init?: RequestInit) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        reject(new Error('aborted'))
      })
    }),
)

describe('fetchCoastToday', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    hangingFetch.mockClear()
    vi.stubGlobal('fetch', hangingFetch)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('still returns the weather when the 112 feed hangs', async () => {
    let settled = false
    const today = fetchCoastToday().finally(() => {
      settled = true
    })

    // The handler imports its modules lazily, so the feed is asked only later
    await vi.waitFor(() => {
      expect(hangingFetch).toHaveBeenCalled()
    })
    await vi.advanceTimersByTimeAsync(10_000)

    expect(settled).toBe(true)
    const result = await today
    expect(result.seas['mar-menor']?.weather).toEqual({
      temp: { min: 24, max: 24 },
      icon: 'sun',
    })
    expect(result.weatherTime).toBe('11:15')
    expect(result.flagsTime).toBeUndefined()
  })
})
