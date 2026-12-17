// Curated by hand from the BELICH publications page; see docs/data-schema.md (Mar Menor report).
import {
  DEFAULT_LOCALE,
  INTL_LOCALE,
  type Locale,
  LOCALES,
} from '@/i18n/locale'

import report from '../../data/mar-menor-report.json'
import reportEn from '../../data/translations/en/mar-menor-report.json'

export type MarMenorReport = {
  title: string
  publisher: string
  /** ISO date of the report PDF */
  publishedOn: string
  /** Period the report covers, as prose in the page language */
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

/**
 * The report in the page language. `title` stays in Spanish in every locale:
 * it is the document's own title.
 */
export const getMarMenorReport = (
  locale: Locale = DEFAULT_LOCALE,
): MarMenorReport => {
  if (locale === DEFAULT_LOCALE) return marMenorReport
  const { publisher, period, conclusion } = reportEn._meta
  return { ...marMenorReport, publisher, period, conclusion }
}

export const MAR_MENOR_COLLECTION_SLUG = 'mar-menor'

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
 * "15 de octubre de 2026" ("15 October 2026" in English) from an ISO date,
 * the same in every time zone.
 */
export const formatReportDate = (
  isoDate: string,
  locale: Locale = DEFAULT_LOCALE,
): string => longDate[locale].format(new Date(`${isoDate}T00:00:00Z`))
