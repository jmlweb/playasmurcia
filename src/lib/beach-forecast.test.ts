import { afterEach, describe, expect, it, vi } from 'vitest'

import { fetchBeachForecast } from './beach-forecast'

const madridToday = new Date().toLocaleDateString('en-CA', {
  timeZone: 'Europe/Madrid',
})

function stubUpstreams(seaSurfaceTemperature: number | null) {
  vi.stubEnv('AEMET_API_KEY', 'test-key')
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL) => {
      const url = String(input)
      if (url.includes('marine-api')) {
        return Response.json({
          current: {
            time: `${madridToday}T12:00`,
            sea_surface_temperature: seaSurfaceTemperature,
            wave_height: null,
          },
        })
      }
      if (url.includes('api.open-meteo.com')) {
        return Response.json({
          daily: {
            time: [madridToday],
            weather_code: [0],
            temperature_2m_max: [20],
            temperature_2m_min: [10],
            wind_speed_10m_max: [10],
            wind_direction_10m_dominant: [90],
            uv_index_max: [3],
            precipitation_probability_max: [0],
          },
        })
      }
      if (url.includes('/prediccion/especifica/playa/')) {
        return Response.json({ estado: 200, datos: 'https://aemet.test/datos' })
      }
      if (url.startsWith('https://aemet.test/')) {
        return Response.json([
          {
            elaborado: 'x',
            prediccion: {
              dia: [
                {
                  fecha: Number(madridToday.replaceAll('-', '')),
                  tAgua: { valor1: 17 },
                  tMaxima: { valor1: 20 },
                },
              ],
            },
          },
        ])
      }
      throw new Error(`Unexpected request: ${url}`)
    }),
  )
}

describe('fetchBeachForecast water temperature', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('falls back to AEMET tAgua when the marine temperature is null', async () => {
    stubUpstreams(null)

    const forecast = await fetchBeachForecast({
      coordinates: [37.4, -1.5],
      aemetId: '3000301',
      sea: 0,
    })

    expect(forecast?.waterTemp).toBe(17)
  })

  it('prefers the marine temperature when the model has one', async () => {
    stubUpstreams(21.6)

    const forecast = await fetchBeachForecast({
      coordinates: [37.5, -1.6],
      aemetId: '3000302',
      sea: 0,
    })

    expect(forecast?.waterTemp).toBe(22)
  })
})
