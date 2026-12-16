// Lifeguard periods and hours per beach from the yearly Plan COPLA annex; see docs/data-schema.md.
import lifeguardSeasons from '../../data/lifeguard-seasons.json'

export type LifeguardPeriod = {
  /** Dates as the annex states them, in Spanish display form */
  dates: string
  /** Daily service hours; absent when the annex gives none for the period */
  hours?: string
}

export type LifeguardSeason = {
  periods: LifeguardPeriod[]
}

const seasons: Record<string, LifeguardSeason> = lifeguardSeasons.values

export const lifeguardSeasonSource = {
  label: lifeguardSeasons.sourceLabel,
  url: lifeguardSeasons.sourceUrl,
  /** Year of the operativo: the dates are republished every summer */
  year: lifeguardSeasons.year,
}

export const getLifeguardSeason = (code: string): LifeguardSeason | undefined =>
  seasons[code]

export const formatLifeguardPeriod = ({
  dates,
  hours,
}: LifeguardPeriod): string => (hours ? `${dates}: ${hours}` : dates)

const MONTH_NAMES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

// Easter moves between March and April, so it never counts towards a month
export const isEasterPeriod = (dates: string): boolean =>
  /^semana santa/i.test(dates)

/**
 * Months (0 = January) with service on at least one day, read from the
 * annex wording: "Del 1 de junio al 30 de septiembre" covers June to
 * September, "1 y 3 de mayo" only May. Easter periods give none.
 */
export const lifeguardMonths = (dates: string): number[] => {
  if (isEasterPeriod(dates)) return []
  const text = dates.toLowerCase()
  const named = MONTH_NAMES.flatMap((name, index) =>
    text.includes(name) ? [index] : [],
  )
  if (named.length < 2 || !/\bal\b/.test(text)) return named
  const first = named[0]
  const last = named[named.length - 1]
  return Array.from({ length: last - first + 1 }, (_, i) => first + i)
}

const seasonMonths = (season: LifeguardSeason): Set<number> =>
  new Set(season.periods.flatMap((period) => lifeguardMonths(period.dates)))

/** Beaches with lifeguard service on at least one day of each month, January first. */
export const countLifeguardedBeachesByMonth = (): number[] => {
  const perBeach = Object.values(seasons).map(seasonMonths)
  return MONTH_NAMES.map(
    (_, month) => perBeach.filter((months) => months.has(month)).length,
  )
}

/** Beaches the annex gives an Easter service to. */
export const countEasterLifeguardedBeaches = (): number =>
  Object.values(seasons).filter((season) =>
    season.periods.some((period) => isEasterPeriod(period.dates)),
  ).length
