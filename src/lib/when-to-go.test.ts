import { describe, expect, it } from 'vitest'

import type { ClimateNormals } from './climate-normals'
import type { SeaTemperatureNormals } from './sea-temperature-normals'

import {
  buildMonthRows,
  formatMonth,
  getSeasons,
  monthWithLeast,
  monthWithMost,
  seasons,
  summarizeSeason,
} from './when-to-go'

const ramp = (start: number) => Array.from({ length: 12 }, (_, i) => start + i)

const climate: ClimateNormals = {
  source: 'AEMET',
  sourceUrl: 'https://www.aemet.es/',
  attribution: '© AEMET',
  period: { from: 1991, to: 2020 },
  stations: [
    {
      id: 'A',
      name: 'Sin sol',
      area: 'Norte',
      maxTemperature: ramp(10),
      minTemperature: ramp(0),
      rainDays: [5, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 6],
      sunHours: null,
    },
    {
      id: 'B',
      name: 'Con sol',
      area: 'Sur',
      maxTemperature: ramp(12),
      minTemperature: ramp(4),
      rainDays: ramp(0),
      sunHours: ramp(5),
    },
  ],
}

const sea: SeaTemperatureNormals = {
  source: 'Copernicus',
  sourceUrl: 'https://doi.org/x',
  period: { from: 1991, to: 2020 },
  months: [14, 14, 15, 16, 18, 22, 25, 26, 25, 22, 19, 16],
}

const lifeguards = [0, 0, 0, 0, 2, 10, 20, 20, 8, 1, 0, 0]

const rows = buildMonthRows(climate, sea, lifeguards)

describe('buildMonthRows', () => {
  it('joins the three sources month by month', () => {
    expect(rows).toHaveLength(12)
    expect(rows[6]).toEqual({
      month: 6,
      air: [
        { max: 16, min: 6 },
        { max: 18, min: 10 },
      ],
      rainDays: 0,
      sunHours: 11,
      seaTemperature: 25,
      lifeguardedBeaches: 20,
    })
  })

  it('takes rain from the first station and sun from the first that has it', () => {
    expect(rows[11]!.rainDays).toBe(6)
    expect(rows[0]!.sunHours).toBe(5)
  })

  it('leaves sunshine undefined when no station records it', () => {
    const noSun = {
      ...climate,
      stations: [climate.stations[0]!],
    }
    expect(buildMonthRows(noSun, sea, lifeguards)[0]!.sunHours).toBeUndefined()
  })
})

describe('summarizeSeason', () => {
  it('covers every month of the year exactly once', () => {
    expect(
      seasons.flatMap((season) => season.months).sort((a, b) => a - b),
    ).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
  })

  it('ranges across stations and months, winter wrapping the year', () => {
    const winter = seasons[3]!
    expect(winter.id).toBe('invierno')
    const summary = summarizeSeason(winter, rows)
    expect(summary.maxTemperature).toEqual({ low: 10, high: 23 })
    expect(summary.minTemperature).toEqual({ low: 0, high: 15 })
    expect(summary.seaTemperature).toEqual({ low: 14, high: 16 })
    expect(summary.rainDays).toEqual({ low: 4, high: 6 })
    expect(summary.lifeguardedBeaches).toBe(0)
  })

  it('reports the busiest lifeguard month of the season', () => {
    const autumn = seasons[2]!
    expect(autumn.id).toBe('otono')
    expect(summarizeSeason(autumn, rows).lifeguardedBeaches).toBe(8)
  })
})

describe('monthWithMost and monthWithLeast', () => {
  it('finds the extreme month, the first on a tie', () => {
    expect(monthWithMost(rows, (row) => row.seaTemperature)).toBe(7)
    expect(monthWithMost(rows, (row) => row.lifeguardedBeaches)).toBe(6)
    expect(monthWithLeast(rows, (row) => row.rainDays)).toBe(5)
  })
})

describe('getSeasons', () => {
  it('returns the Spanish seasons by default', () => {
    expect(getSeasons()).toEqual(seasons)
    expect(seasons.map(({ name }) => name)).toEqual([
      'Primavera',
      'Verano',
      'Otoño',
      'Invierno',
    ])
    expect(seasons[3]!.monthsLabel).toBe('diciembre a febrero')
  })

  it('names the seasons and their months in English, with the same months', () => {
    const english = getSeasons('en')
    expect(english.map(({ name }) => name)).toEqual([
      'Spring',
      'Summer',
      'Autumn',
      'Winter',
    ])
    expect(english[3]!.monthsLabel).toBe('December to February')
    expect(english.map(({ id, months }) => ({ id, months }))).toEqual(
      seasons.map(({ id, months }) => ({ id, months })),
    )
  })
})

describe('formatMonth', () => {
  it('names the month in the page language', () => {
    expect(formatMonth(0)).toBe('enero')
    expect(formatMonth(7)).toBe('agosto')
    expect(formatMonth(0, 'en')).toBe('January')
    expect(formatMonth(11, 'en')).toBe('December')
  })
})
