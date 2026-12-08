// Curated by hand from the BELICH publications page; see docs/data-schema.md (Mar Menor report).
import report from '../../data/mar-menor-report.json'

export type MarMenorReport = {
  title: string
  publisher: string
  /** ISO date of the report PDF */
  publishedOn: string
  /** Period the report covers, as Spanish prose */
  period: string
  /** One sentence, paraphrased from the report's own conclusion */
  conclusion: string
  url: string
  /** Page that lists every report, where a newer one shows up first */
  indexUrl: string
  /** ISO date the index was last checked for a newer report */
  checkedOn: string
}

export const marMenorReport: MarMenorReport = report

export const MAR_MENOR_COLLECTION_SLUG = 'mar-menor'

const longDate = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

/** "15 de octubre de 2026" from an ISO date, the same in every time zone. */
export const formatReportDate = (isoDate: string): string =>
  longDate.format(new Date(`${isoDate}T00:00:00Z`))
