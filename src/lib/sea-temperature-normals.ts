// Written by scripts/sea-temperature-normals.py; see docs/data-schema.md (Sea temperature normals).
import {
  DEFAULT_LOCALE,
  INTL_LOCALE,
  type Locale,
  LOCALES,
} from '@/i18n/locale'

import normals from '../../data/sea-temperature-normals.json'

export type SeaTemperatureNormals = {
  /** Attribution the Copernicus Marine licence asks for */
  source: string
  sourceUrl: string
  /** Reference period, both years included */
  period: { from: number; to: number }
  /** Mean sea surface temperature in °C, January first */
  months: number[]
}

export const seaTemperatureNormals: SeaTemperatureNormals = normals

// The satellite product masks the lagoon as land, so only this sea has normals
export const MEDITERRANEAN_COLLECTION_SLUG = 'mar-mediterraneo'

const perLocale = <T>(build: (locale: Locale) => T): Record<Locale, T> =>
  Object.fromEntries(
    LOCALES.map((locale) => [locale, build(locale)]),
  ) as Record<Locale, T>

const monthName = perLocale(
  (locale) =>
    new Intl.DateTimeFormat(INTL_LOCALE[locale], {
      month: 'long',
      timeZone: 'UTC',
    }),
)

const oneDecimal = perLocale(
  (locale) =>
    new Intl.NumberFormat(INTL_LOCALE[locale], {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }),
)

/** "enero" for 0 ("January" in English), the same in every time zone. */
export const formatMonthName = (
  monthIndex: number,
  locale: Locale = DEFAULT_LOCALE,
): string => monthName[locale].format(new Date(Date.UTC(2020, monthIndex, 1)))

/** "14,8 °C" ("14.8 °C" in English) */
export const formatSeaTemperature = (
  celsius: number,
  locale: Locale = DEFAULT_LOCALE,
): string => `${oneDecimal[locale].format(celsius)} °C`
