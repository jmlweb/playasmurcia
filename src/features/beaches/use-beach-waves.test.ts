import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type * as OpenMeteo from '@/lib/open-meteo'

type MarineWeather = OpenMeteo.MarineWeather

// The server function is the bare handler, so the test runs it directly
vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => ({
    validator: () => ({
      handler: <T>(handler: T) => handler,
    }),
  }),
}))

vi.mock('@/lib/db-data/beach-queries', () => ({
  getBeachWeatherTargets: async () => [
    { code: '668', coordinates: [37.43, -1.48], sea: 2 },
  ],
}))

const fetchMarineWeather = vi.fn<() => Promise<MarineWeather | null>>()

vi.mock('@/lib/open-meteo', async (importOriginal) => ({
  ...(await importOriginal<typeof OpenMeteo>()),
  fetchMarineWeather,
}))

const { fetchMarineWeatherFn } = await import('./use-beach-waves')

const runHandler = fetchMarineWeatherFn as unknown as (context: {
  data: { code: string }
}) => Promise<MarineWeather | null>

describe('fetchMarineWeatherFn', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    fetchMarineWeather.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('resolves to null when Open-Meteo never answers', async () => {
    fetchMarineWeather.mockReturnValue(Promise.race<MarineWeather | null>([]))
    let settled = false
    const marine = runHandler({ data: { code: '668' } }).finally(() => {
      settled = true
    })

    // The handler imports its modules lazily, so Open-Meteo is asked only later
    await vi.waitFor(() => {
      expect(fetchMarineWeather).toHaveBeenCalled()
    })
    expect(settled).toBe(false)
    await vi.advanceTimersByTimeAsync(10_000)

    expect(settled).toBe(true)
    await expect(marine).resolves.toBeNull()
  })

  it('resolves to null when Open-Meteo fails', async () => {
    fetchMarineWeather.mockRejectedValue(new Error('Open-Meteo is down'))

    await expect(runHandler({ data: { code: '668' } })).resolves.toBeNull()
  })

  it('returns the marine weather when Open-Meteo answers in time', async () => {
    const waves = { waveHeight: 0.4 } as MarineWeather
    fetchMarineWeather.mockResolvedValue(waves)

    await expect(runHandler({ data: { code: '668' } })).resolves.toBe(waves)
  })
})
