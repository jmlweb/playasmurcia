// Written by scripts/fetch-climate-normals.ts; see docs/data-schema.md (Climate normals).
import { DEFAULT_LOCALE, INTL_LOCALE, type Locale } from '@/i18n/locale'

import normals from '../../data/climate-normals.json'

export type ClimateStation = {
  /** AEMET station id (indicativo) */
  id: string
  name: string
  /** Stretch of coast the station speaks for */
  area: string
  /** Mean daily maximum in °C, January first */
  maxTemperature: number[]
  /** Mean daily minimum in °C, January first */
  minTemperature: number[]
  /** Mean days with 1 mm of precipitation or more */
  rainDays: number[]
  /** Mean daily hours of sunshine; null when the station does not record it */
  sunHours: number[] | null
}

export type ClimateNormals = {
  source: string
  sourceUrl: string
  /** Credit AEMET asks for when its data is reproduced */
  attribution: string
  /** Reference period, both years included */
  period: { from: number; to: number }
  stations: ClimateStation[]
}

export const climateNormals: ClimateNormals = normals

const perLocale = <T>(build: (tag: string) => T): Record<Locale, T> => ({
  es: build(INTL_LOCALE.es),
  en: build(INTL_LOCALE.en),
})

const wholeNumber = perLocale(
  (tag) => new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }),
)

const oneDecimal = perLocale(
  (tag) =>
    new Intl.NumberFormat(tag, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }),
)

/** "29": a whole number in the page language */
export const formatWholeNumber = (
  value: number,
  locale: Locale = DEFAULT_LOCALE,
): string => wholeNumber[locale].format(value)

/** "29 °C": air temperature reads better without decimals */
export const formatAirTemperature = (
  celsius: number,
  locale: Locale = DEFAULT_LOCALE,
): string => `${wholeNumber[locale].format(celsius)} °C`

/** "30 / 24 °C", maximum first */
export const formatTemperatureRange = (
  max: number,
  min: number,
  locale: Locale = DEFAULT_LOCALE,
): string =>
  `${wholeNumber[locale].format(max)} / ${wholeNumber[locale].format(min)} °C`

/** "0,3" in Spanish, "0.3" in English */
export const formatOneDecimal = (
  value: number,
  locale: Locale = DEFAULT_LOCALE,
): string => oneDecimal[locale].format(value)
