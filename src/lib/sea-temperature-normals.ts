// Written by scripts/sea-temperature-normals.py; see docs/data-schema.md (Sea temperature normals).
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

const monthName = new Intl.DateTimeFormat('es-ES', {
  month: 'long',
  timeZone: 'UTC',
})

const oneDecimal = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

/** "enero" for 0, the same in every time zone. */
export const formatMonthName = (monthIndex: number): string =>
  monthName.format(new Date(Date.UTC(2020, monthIndex, 1)))

/** "14,8 °C" */
export const formatSeaTemperature = (celsius: number): string =>
  `${oneDecimal.format(celsius)} °C`
