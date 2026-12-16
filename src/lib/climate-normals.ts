// Written by scripts/fetch-climate-normals.ts; see docs/data-schema.md (Climate normals).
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

const wholeNumber = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 })

const oneDecimal = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

/** "29 °C": air temperature reads better without decimals */
export const formatAirTemperature = (celsius: number): string =>
  `${wholeNumber.format(celsius)} °C`

/** "30 / 24 °C", maximum first */
export const formatTemperatureRange = (max: number, min: number): string =>
  `${wholeNumber.format(max)} / ${wholeNumber.format(min)} °C`

/** "0,3" */
export const formatOneDecimal = (value: number): string =>
  oneDecimal.format(value)
