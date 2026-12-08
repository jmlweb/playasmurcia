// Curated from official sources; see docs/data-schema.md (Municipality facts).
import facts from '../../data/municipality-facts.json'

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
  /** Gazette issue that published the declaration */
  reference: string
  referenceUrl: string
}

export const fiestaLevelLabels: Record<FiestaLevel, string> = {
  internacional: 'Interés Turístico Internacional',
  nacional: 'Interés Turístico Nacional',
  regional: 'Interés Turístico Regional',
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

export const factSources: FactSources = {
  population: {
    label: facts.population.source,
    url: facts.population.sourceUrl,
  },
  appraisedValue: {
    label: facts.appraisedValue.source,
    url: facts.appraisedValue.sourceUrl,
  },
  regionalAppraisedValue: facts.appraisedValue.regionalAverage,
  income: {
    label: facts.income.source,
    url: facts.income.sourceUrl,
    note: facts.income.note,
    nationalAverage: facts.income.nationalAverage,
  },
  touristHousing: {
    label: facts.touristHousing.source,
    url: facts.touristHousing.sourceUrl,
    releaseFrequency: facts.touristHousing.releaseFrequency,
    nationalSharePercent: facts.touristHousing.nationalSharePercent,
  },
  touristOfficesVerifiedOn: facts.touristOffices.verifiedOn,
  summerHealth: {
    label: facts.summerHealth.source,
    url: facts.summerHealth.sourceUrl,
    season: facts.summerHealth.season,
    planEndsOn: facts.summerHealth.planEndsOn,
  },
  fiestas: {
    label: facts.fiestas.source,
    url: facts.fiestas.sourceUrl,
    updated: facts.fiestas.updated,
  },
}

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

// Missing figures stay absent: the page shows nothing rather than an estimate
export const getMunicipalityFacts = (ineCode: string): MunicipalityFacts => {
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
            quarter: facts.appraisedValue.quarter,
          },
        }),
    ...(eurPerPerson === undefined
      ? {}
      : { income: { eurPerPerson, year: facts.income.year } }),
    ...(housing === undefined
      ? {}
      : {
          touristHousing: { ...housing, period: facts.touristHousing.period },
        }),
    touristOffices: officeValues[ineCode] ?? [],
    summerHealth: summerHealthValues[ineCode] ?? [],
    fiestas: getFiestas(ineCode),
  }
}

// es-ES skips the separator on four digits by default; these figures need it
const groupThousands = (digits: string): string =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')

export const formatPopulation = (value: number): string =>
  groupThousands(String(Math.round(value)))

export const formatEurPerM2 = (value: number): string => {
  const [whole = '0', decimal = '0'] = value.toFixed(1).split('.')
  return `${groupThousands(whole)},${decimal} €/m²`
}

export const formatEuros = (value: number): string =>
  `${groupThousands(String(Math.round(value)))} €`

export const formatPercent = (value: number): string =>
  `${value.toFixed(2).replace('.', ',')} %`

const longDate = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "18 de octubre de 2026" from an ISO date, the same in every time zone. */
export const formatFactDate = (isoDate: string): string =>
  longDate.format(new Date(`${isoDate}T00:00:00Z`))

/** The dates the source gives for one point, or undefined when it gives none. */
export const summerHealthPeriod = ({
  from,
  until,
}: Pick<SummerHealthPoint, 'from' | 'until'>): string | undefined => {
  if (from && until) {
    return `Del ${formatFactDate(from)} al ${formatFactDate(until)}`
  }
  if (until) return `Hasta el ${formatFactDate(until)}`
  if (from) return `Desde el ${formatFactDate(from)}`
  return undefined
}
