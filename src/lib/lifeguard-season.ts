// Lifeguard periods and hours per beach from the yearly Plan COPLA annex; see docs/data-schema.md.
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'

import lifeguardSeasons from '../../data/lifeguard-seasons.json'
import lifeguardSeasonsEn from '../../data/translations/en/lifeguard-seasons.json'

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

/** The source with its label in the given language. */
export const getLifeguardSeasonSource = (locale: Locale = DEFAULT_LOCALE) =>
  locale === DEFAULT_LOCALE
    ? lifeguardSeasonSource
    : {
        ...lifeguardSeasonSource,
        label: lifeguardSeasonsEn._meta.sourceLabel,
      }

export const getLifeguardSeason = (code: string): LifeguardSeason | undefined =>
  seasons[code]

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

const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const MONTH = `(${MONTH_NAMES.join('|')})`

const monthEn = (name: string): string =>
  MONTH_NAMES_EN[MONTH_NAMES.indexOf(name.toLowerCase())] ?? name

// The annex words its dates with a handful of patterns, so they are rewritten
// by rule instead of translated one by one. Order matters: ranges go before
// the bare month names they contain.
const DATE_RULES_EN: [pattern: RegExp, replacement: string][] = [
  [
    /del viernes de dolores al domingo de resurrección/gi,
    'from the Friday of Sorrows to Easter Sunday',
  ],
  [/semana santa/gi, 'Easter week'],
  [/fines de semana de /gi, 'weekends in '],
  [/\bdías /gi, ''],
]

const translateDates = (dates: string): string => {
  const text = DATE_RULES_EN.reduce(
    (result, [pattern, replacement]) => result.replace(pattern, replacement),
    dates,
  )
    .replace(
      new RegExp(`del (\\d{1,2}) de ${MONTH} al (\\d{1,2}) de ${MONTH}`, 'gi'),
      (_match, fromDay: string, from: string, toDay: string, to: string) =>
        `${fromDay} ${monthEn(from)} to ${toDay} ${monthEn(to)}`,
    )
    .replace(
      new RegExp(`del (\\d{1,2}) al (\\d{1,2}) de ${MONTH}`, 'gi'),
      (_match, fromDay: string, toDay: string, month: string) =>
        `${fromDay} to ${toDay} ${monthEn(month)}`,
    )
    .replace(
      new RegExp(`(\\d{1,2}) de ${MONTH}`, 'gi'),
      (_match, day: string, month: string) => `${day} ${monthEn(month)}`,
    )
    .replace(new RegExp(`\\b${MONTH}\\b`, 'gi'), (month) => monthEn(month))
    .replace(/ y /g, ' and ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * The annex dates in the given language: "Del 1 de julio al 31 de agosto"
 * reads "1 July to 31 August" in English. Wording outside the known patterns
 * is left as the annex writes it.
 */
export const formatLifeguardDates = (
  dates: string,
  locale: Locale = DEFAULT_LOCALE,
): string => (locale === DEFAULT_LOCALE ? dates : translateDates(dates))

export const formatLifeguardPeriod = (
  { dates, hours }: LifeguardPeriod,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const text = formatLifeguardDates(dates, locale)
  return hours ? `${text}: ${hours}` : text
}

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
  const [first] = named
  const last = named.at(-1)
  if (first === undefined || last === undefined) return named
  if (named.length < 2 || !/\bal\b/.test(text)) return named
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
