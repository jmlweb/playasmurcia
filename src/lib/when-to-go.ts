import type { ClimateNormals } from '@/lib/climate-normals'
import type { SeaTemperatureNormals } from '@/lib/sea-temperature-normals'

export type MonthRow = {
  /** 0 = January */
  month: number
  /** One entry per climate station, in the order of the normals file */
  air: { max: number; min: number }[]
  /** Days with 1 mm of rain or more at the first station */
  rainDays: number
  /** Daily hours of sunshine at the first station that records them */
  sunHours: number | undefined
  seaTemperature: number
  /** Beaches with lifeguard service on at least one day of the month */
  lifeguardedBeaches: number
}

export type Season = {
  id: 'primavera' | 'verano' | 'otono' | 'invierno'
  name: string
  /** Month indices in calendar order of the season */
  months: number[]
  monthsLabel: string
}

export const seasons: Season[] = [
  {
    id: 'primavera',
    name: 'Primavera',
    months: [2, 3, 4],
    monthsLabel: 'marzo a mayo',
  },
  {
    id: 'verano',
    name: 'Verano',
    months: [5, 6, 7],
    monthsLabel: 'junio a agosto',
  },
  {
    id: 'otono',
    name: 'Otoño',
    months: [8, 9, 10],
    monthsLabel: 'septiembre a noviembre',
  },
  {
    id: 'invierno',
    name: 'Invierno',
    months: [11, 0, 1],
    monthsLabel: 'diciembre a febrero',
  },
]

export const buildMonthRows = (
  climate: ClimateNormals,
  sea: SeaTemperatureNormals,
  lifeguardedByMonth: number[],
): MonthRow[] => {
  const [reference] = climate.stations
  const sunStation = climate.stations.find((station) => station.sunHours)
  return Array.from({ length: 12 }, (_, month) => ({
    month,
    air: climate.stations.map((station) => ({
      max: station.maxTemperature[month],
      min: station.minTemperature[month],
    })),
    rainDays: reference.rainDays[month],
    sunHours: sunStation?.sunHours?.[month],
    seaTemperature: sea.months[month],
    lifeguardedBeaches: lifeguardedByMonth[month],
  }))
}

export type Range = { low: number; high: number }

const rangeOf = (values: number[]): Range => ({
  low: Math.min(...values),
  high: Math.max(...values),
})

export type SeasonSummary = {
  season: Season
  /** Across every station and month of the season */
  maxTemperature: Range
  minTemperature: Range
  rainDays: Range
  sunHours: Range | undefined
  seaTemperature: Range
  /** Highest monthly count of beaches with lifeguard */
  lifeguardedBeaches: number
}

export const summarizeSeason = (
  season: Season,
  rows: MonthRow[],
): SeasonSummary => {
  const months = season.months.map((month) => rows[month])
  const sun = months.flatMap(({ sunHours }) =>
    sunHours === undefined ? [] : [sunHours],
  )
  return {
    season,
    maxTemperature: rangeOf(
      months.flatMap(({ air }) => air.map(({ max }) => max)),
    ),
    minTemperature: rangeOf(
      months.flatMap(({ air }) => air.map(({ min }) => min)),
    ),
    rainDays: rangeOf(months.map(({ rainDays }) => rainDays)),
    sunHours: sun.length > 0 ? rangeOf(sun) : undefined,
    seaTemperature: rangeOf(months.map(({ seaTemperature }) => seaTemperature)),
    lifeguardedBeaches: Math.max(
      ...months.map(({ lifeguardedBeaches }) => lifeguardedBeaches),
    ),
  }
}

/** Index of the row with the highest value; the first one wins a tie. */
export const monthWithMost = (
  rows: MonthRow[],
  pick: (row: MonthRow) => number,
): number =>
  rows.reduce((best, row) => (pick(row) > pick(best) ? row : best)).month

export const monthWithLeast = (
  rows: MonthRow[],
  pick: (row: MonthRow) => number,
): number => monthWithMost(rows, (row) => -pick(row))
