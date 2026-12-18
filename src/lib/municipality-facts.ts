// Curated from official sources; see docs/data-schema.md (Municipality facts).
import {
  DEFAULT_LOCALE,
  INTL_LOCALE,
  type Locale,
  LOCALES,
  type Messages,
} from '@/i18n/locale'

import municipalities from '../../data/municipalities.json'
import facts from '../../data/municipality-facts.json'
import factsEn from '../../data/translations/en/municipality-facts.json'

export type TouristOffice = {
  name: string
  address: string
  phone: string
  url: string
}

export type TouristHousing = {
  homes: number
  beds: number
  /** Share of the municipality's housing stock, in percent */
  sharePercent: number
}

export type SummerHealthPoint = {
  name: string
  detail: string
  /** ISO dates, only when the source gives them for this point */
  from?: string
  until?: string
}

export const FiestaLevel = {
  INTERNACIONAL: 'internacional',
  NACIONAL: 'nacional',
  REGIONAL: 'regional',
} as const
export type FiestaLevel = (typeof FiestaLevel)[keyof typeof FiestaLevel]

export type Fiesta = {
  name: string
  /** Level on the ITREM list the fiesta appears in */
  level: FiestaLevel
  /** Months it is usually held in, 1 (January) to 12; dates move every year */
  months: number[]
  /** Gazette issue that published the declaration */
  reference: string
  referenceUrl: string
}

export const fiestaLevelLabels: Record<FiestaLevel, string> = {
  internacional: 'Interés Turístico Internacional',
  nacional: 'Interés Turístico Nacional',
  regional: 'Interés Turístico Regional',
}

/** The labels above per locale; new code reads these. */
export const fiestaLevelMessages: Messages<Record<FiestaLevel, string>> = {
  es: fiestaLevelLabels,
  en: {
    internacional: 'International Tourist Interest',
    nacional: 'National Tourist Interest',
    regional: 'Regional Tourist Interest',
  },
}

export type MunicipalityFacts = {
  population?: { value: number; year: number }
  appraisedValue?: { eurPerM2: number; quarter: string }
  /** Net income per person (euros), ADRH */
  income?: { eurPerPerson: number; year: number }
  touristHousing?: TouristHousing & { period: string }
  touristOffices: TouristOffice[]
  /** Urgent-care points of the summer plan, empty when the note names none */
  summerHealth: SummerHealthPoint[]
  /** Fiestas declared of tourist interest, empty when the lists name none */
  fiestas: Fiesta[]
}

export type FactSources = {
  population: { label: string; url: string }
  appraisedValue: { label: string; url: string }
  regionalAppraisedValue: number
  income: { label: string; url: string; note: string; nationalAverage: number }
  touristHousing: {
    label: string
    url: string
    releaseFrequency: string
    nationalSharePercent: number
  }
  touristOfficesVerifiedOn: string
  summerHealth: {
    label: string
    url: string
    season: number
    /** ISO date the summer plan as a whole ends */
    planEndsOn: string
  }
  fiestas: { label: string; url: string; updated: string }
}

const populationValues: Record<string, number> = facts.population.values
const appraisedValues: Record<string, number> = facts.appraisedValue.values
const incomeValues: Record<string, number> = facts.income.values
const touristHousingValues: Record<string, TouristHousing> =
  facts.touristHousing.values
const officeValues: Record<string, TouristOffice[]> =
  facts.touristOffices.values
const summerHealthValues: Record<string, SummerHealthPoint[]> =
  facts.summerHealth.values
const isFiestaLevel = (level: string): level is FiestaLevel =>
  Object.values<string>(FiestaLevel).includes(level)
const fiestaEntries: Record<
  string,
  (Omit<Fiesta, 'level'> & { level: string })[]
> = facts.fiestas.values

/** Id of the overlay entry that holds the English source lines and notes */
export const FACTS_META_ID = '_meta'

/** Overlay id of one urgent-care point; names repeat across municipalities */
export const summerHealthTranslationId = (
  ineCode: string,
  name: string,
): string => `summerHealth/${ineCode}/${name}`

const summerHealthEn: Readonly<
  Record<string, { sourceHash: string; name?: string; detail?: string }>
> = factsEn

const SPANISH_MONTHS = [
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

const monthAndYear = new Intl.DateTimeFormat(INTL_LOCALE.en, {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * The data file writes reference periods as Spanish prose in two fixed
 * shapes: "2.º trimestre de 2026" becomes "Q2 2026" and "mayo de 2026"
 * becomes "May 2026" in English. Any other text is returned unchanged.
 */
export const formatFactPeriod = (
  period: string,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  if (locale === DEFAULT_LOCALE) return period
  const quarter = /^(\d)\.º trimestre de (\d{4})$/.exec(period)
  if (quarter) return `Q${quarter[1]} ${quarter[2]}`
  const month = /^(\p{L}+) de (\d{4})$/u.exec(period)
  const monthIndex = month ? SPANISH_MONTHS.indexOf(month[1]) : -1
  return month && monthIndex >= 0
    ? monthAndYear.format(new Date(Date.UTC(Number(month[2]), monthIndex, 1)))
    : period
}

/** Source lines, notes and reference dates in the page language. */
export const getFactSources = (
  locale: Locale = DEFAULT_LOCALE,
): FactSources => {
  const en = locale === DEFAULT_LOCALE ? undefined : factsEn[FACTS_META_ID]
  return {
    population: {
      label: en?.populationSource ?? facts.population.source,
      url: facts.population.sourceUrl,
    },
    appraisedValue: {
      label: en?.appraisedValueSource ?? facts.appraisedValue.source,
      url: facts.appraisedValue.sourceUrl,
    },
    regionalAppraisedValue: facts.appraisedValue.regionalAverage,
    income: {
      label: en?.incomeSource ?? facts.income.source,
      url: facts.income.sourceUrl,
      note: en?.incomeNote ?? facts.income.note,
      nationalAverage: facts.income.nationalAverage,
    },
    touristHousing: {
      label: en?.touristHousingSource ?? facts.touristHousing.source,
      url: facts.touristHousing.sourceUrl,
      releaseFrequency:
        en?.touristHousingReleaseFrequency ??
        facts.touristHousing.releaseFrequency,
      nationalSharePercent: facts.touristHousing.nationalSharePercent,
    },
    touristOfficesVerifiedOn: facts.touristOffices.verifiedOn,
    summerHealth: {
      label: en?.summerHealthSource ?? facts.summerHealth.source,
      url: facts.summerHealth.sourceUrl,
      season: facts.summerHealth.season,
      planEndsOn: facts.summerHealth.planEndsOn,
    },
    fiestas: {
      label: en?.fiestasSource ?? facts.fiestas.source,
      url: facts.fiestas.sourceUrl,
      updated: formatFactPeriod(facts.fiestas.updated, locale),
    },
  }
}

export const factSources: FactSources = getFactSources()

class UnknownFiestaLevelError extends Error {
  constructor(name: string, level: string) {
    super(`Unknown fiesta level "${level}" for "${name}"`)
    this.name = 'UnknownFiestaLevelError'
  }
}

const getFiestas = (ineCode: string): Fiesta[] =>
  (fiestaEntries[ineCode] ?? []).map(({ level, ...fiesta }) => {
    if (!isFiestaLevel(level)) {
      throw new UnknownFiestaLevelError(fiesta.name, level)
    }
    return { ...fiesta, level }
  })

// Point names are proper names with a Spanish acronym, so the overlay
// translates them together with their detail line
const getSummerHealth = (
  ineCode: string,
  locale: Locale,
): SummerHealthPoint[] => {
  const points = summerHealthValues[ineCode] ?? []
  if (locale === DEFAULT_LOCALE) return points
  return points.map((point) => {
    const id = summerHealthTranslationId(ineCode, point.name)
    const copy = Object.hasOwn(summerHealthEn, id)
      ? summerHealthEn[id]
      : undefined
    return {
      ...point,
      name: copy?.name ?? point.name,
      detail: copy?.detail ?? point.detail,
    }
  })
}

// Missing figures stay absent: the page shows nothing rather than an estimate
export const getMunicipalityFacts = (
  ineCode: string,
  locale: Locale = DEFAULT_LOCALE,
): MunicipalityFacts => {
  const population = populationValues[ineCode]
  const eurPerM2 = appraisedValues[ineCode]
  const eurPerPerson = incomeValues[ineCode]
  const housing = touristHousingValues[ineCode]
  return {
    ...(population === undefined
      ? {}
      : { population: { value: population, year: facts.population.year } }),
    ...(eurPerM2 === undefined
      ? {}
      : {
          appraisedValue: {
            eurPerM2,
            quarter: formatFactPeriod(facts.appraisedValue.quarter, locale),
          },
        }),
    ...(eurPerPerson === undefined
      ? {}
      : { income: { eurPerPerson, year: facts.income.year } }),
    ...(housing === undefined
      ? {}
      : {
          touristHousing: {
            ...housing,
            period: formatFactPeriod(facts.touristHousing.period, locale),
          },
        }),
    touristOffices: officeValues[ineCode] ?? [],
    summerHealth: getSummerHealth(ineCode, locale),
    fiestas: getFiestas(ineCode),
  }
}

export const FactMetric = {
  POPULATION: 'population',
  APPRAISED_VALUE: 'appraisedValue',
  INCOME: 'income',
  TOURIST_HOUSING_SHARE: 'touristHousingShare',
} as const
export type FactMetric = (typeof FactMetric)[keyof typeof FactMetric]

export type FactComparisonRow = {
  ineCode: string
  name: string
  value: number
}

const metricValues: Record<FactMetric, Record<string, number>> = {
  population: populationValues,
  appraisedValue: appraisedValues,
  income: incomeValues,
  touristHousingShare: Object.fromEntries(
    Object.entries(touristHousingValues).map(([ineCode, housing]) => [
      ineCode,
      housing.sharePercent,
    ]),
  ),
}

/**
 * One figure for every coastal municipality that has it, highest first, so a
 * page can show where its own municipality stands. Municipalities without
 * the figure are left out rather than drawn as zero.
 */
export const getFactComparison = (metric: FactMetric): FactComparisonRow[] =>
  municipalities
    .flatMap(({ id, name }) => {
      const value = metricValues[metric][id]
      return value === undefined ? [] : [{ ineCode: id, name, value }]
    })
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, 'es'))

const THOUSANDS_SEPARATOR: Messages<string> = { es: '.', en: ',' }
const DECIMAL_SEPARATOR: Messages<string> = { es: ',', en: '.' }

// es-ES skips the separator on four digits by default; these figures need it
const groupThousands = (digits: string, locale: Locale): string =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS_SEPARATOR[locale])

export const formatPopulation = (
  value: number,
  locale: Locale = DEFAULT_LOCALE,
): string => groupThousands(String(Math.round(value)), locale)

/** "1.952,8 €/m²"; English puts the symbol first: "€1,952.8/m²" */
export const formatEurPerM2 = (
  value: number,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const [whole = '0', decimal = '0'] = value.toFixed(1).split('.')
  const amount = `${groupThousands(whole, locale)}${DECIMAL_SEPARATOR[locale]}${decimal}`
  return locale === DEFAULT_LOCALE ? `${amount} €/m²` : `€${amount}/m²`
}

/** "13.902 €"; "€13,902" in English */
export const formatEuros = (
  value: number,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  const amount = groupThousands(String(Math.round(value)), locale)
  return locale === DEFAULT_LOCALE ? `${amount} €` : `€${amount}`
}

/** "2,27 %"; "2.27%" in English, which sets no space before the sign */
export const formatPercent = (
  value: number,
  locale: Locale = DEFAULT_LOCALE,
): string =>
  locale === DEFAULT_LOCALE
    ? `${value.toFixed(2).replace('.', DECIMAL_SEPARATOR[locale])} %`
    : `${value.toFixed(2)}%`

const longDate = Object.fromEntries(
  LOCALES.map((locale) => [
    locale,
    new Intl.DateTimeFormat(INTL_LOCALE[locale], {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }),
  ]),
) as Record<Locale, Intl.DateTimeFormat>

/**
 * "18 de octubre de 2026" ("18 October 2026" in English) from an ISO date,
 * the same in every time zone.
 */
export const formatFactDate = (
  isoDate: string,
  locale: Locale = DEFAULT_LOCALE,
): string => longDate[locale].format(new Date(`${isoDate}T00:00:00Z`))

type PeriodMessages = {
  between: (from: string, until: string) => string
  until: (date: string) => string
  from: (date: string) => string
}

const periodMessages: Messages<PeriodMessages> = {
  es: {
    between: (from, until) => `Del ${from} al ${until}`,
    until: (date) => `Hasta el ${date}`,
    from: (date) => `Desde el ${date}`,
  },
  en: {
    between: (from, until) => `From ${from} to ${until}`,
    until: (date) => `Until ${date}`,
    from: (date) => `From ${date}`,
  },
}

/** The dates the source gives for one point, or undefined when it gives none. */
export const summerHealthPeriod = (
  { from, until }: Pick<SummerHealthPoint, 'from' | 'until'>,
  locale: Locale = DEFAULT_LOCALE,
): string | undefined => {
  const messages = periodMessages[locale]
  if (from && until) {
    return messages.between(
      formatFactDate(from, locale),
      formatFactDate(until, locale),
    )
  }
  if (until) return messages.until(formatFactDate(until, locale))
  if (from) return messages.from(formatFactDate(from, locale))
  return undefined
}
