import type { ClimateNormals } from '@/lib/climate-normals'
import type { SeaTemperatureNormals } from '@/lib/sea-temperature-normals'

import {
  DEFAULT_LOCALE,
  INTL_LOCALE,
  type Locale,
  type Messages,
} from '@/i18n/locale'
import { required } from '@/lib/required'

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

type SeasonCopy = Pick<Season, 'name' | 'monthsLabel'>

export const SeasonMessages: Messages<Record<Season['id'], SeasonCopy>> = {
  es: {
    primavera: { name: 'Primavera', monthsLabel: 'marzo a mayo' },
    verano: { name: 'Verano', monthsLabel: 'junio a agosto' },
    otono: { name: 'Otoño', monthsLabel: 'septiembre a noviembre' },
    invierno: { name: 'Invierno', monthsLabel: 'diciembre a febrero' },
  },
  en: {
    primavera: { name: 'Spring', monthsLabel: 'March to May' },
    verano: { name: 'Summer', monthsLabel: 'June to August' },
    otono: { name: 'Autumn', monthsLabel: 'September to November' },
    invierno: { name: 'Winter', monthsLabel: 'December to February' },
  },
}

// Month indices in calendar order of each season
const SEASON_MONTHS: { id: Season['id']; months: number[] }[] = [
  { id: 'primavera', months: [2, 3, 4] },
  { id: 'verano', months: [5, 6, 7] },
  { id: 'otono', months: [8, 9, 10] },
  { id: 'invierno', months: [11, 0, 1] },
]

/** The four seasons with their name and months in the page language. */
export const getSeasons = (locale: Locale = DEFAULT_LOCALE): Season[] =>
  SEASON_MONTHS.map((season) => ({
    ...season,
    ...SeasonMessages[locale][season.id],
  }))

export const seasons: Season[] = getSeasons()

const monthName: Record<Locale, Intl.DateTimeFormat> = {
  es: new Intl.DateTimeFormat(INTL_LOCALE.es, {
    month: 'long',
    timeZone: 'UTC',
  }),
  en: new Intl.DateTimeFormat(INTL_LOCALE.en, {
    month: 'long',
    timeZone: 'UTC',
  }),
}

/** "enero" / "January" for 0, the same in every time zone. */
export const formatMonth = (
  monthIndex: number,
  locale: Locale = DEFAULT_LOCALE,
): string => monthName[locale].format(new Date(Date.UTC(2020, monthIndex, 1)))

const valueOf = (values: readonly number[], month: number): number =>
  required(values[month], `value for month ${month}`)

export const buildMonthRows = (
  climate: ClimateNormals,
  sea: SeaTemperatureNormals,
  lifeguardedByMonth: number[],
): MonthRow[] => {
  const reference = required(climate.stations[0], 'climate station')
  const sunStation = climate.stations.find((station) => station.sunHours)
  return Array.from({ length: 12 }, (_, month) => ({
    month,
    air: climate.stations.map((station) => ({
      max: valueOf(station.maxTemperature, month),
      min: valueOf(station.minTemperature, month),
    })),
    rainDays: valueOf(reference.rainDays, month),
    sunHours: sunStation?.sunHours?.[month],
    seaTemperature: valueOf(sea.months, month),
    lifeguardedBeaches: valueOf(lifeguardedByMonth, month),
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
  const months = season.months.map((month) =>
    required(rows[month], `row for month ${month}`),
  )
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
