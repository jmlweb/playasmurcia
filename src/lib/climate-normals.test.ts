import { describe, expect, it } from 'vitest'

import {
  climateNormals,
  formatAirTemperature,
  formatOneDecimal,
  formatTemperatureRange,
  formatWholeNumber,
} from './climate-normals'

describe('climate normals data', () => {
  it('has twelve plausible months per station', () => {
    expect(climateNormals.stations.length).toBeGreaterThan(0)
    climateNormals.stations.forEach((station) => {
      expect(station.maxTemperature, station.id).toHaveLength(12)
      expect(station.minTemperature, station.id).toHaveLength(12)
      expect(station.rainDays, station.id).toHaveLength(12)
      station.maxTemperature.forEach((max, month) => {
        expect(max, station.id).toBeGreaterThan(station.minTemperature[month]!)
        expect(max, station.id).toBeLessThan(40)
      })
      station.rainDays.forEach((days) => {
        expect(days, station.id).toBeGreaterThanOrEqual(0)
        expect(days, station.id).toBeLessThan(31)
      })
      if (station.sunHours) expect(station.sunHours).toHaveLength(12)
    })
  })

  it('has sunshine hours from at least one station', () => {
    expect(
      climateNormals.stations.some((station) => station.sunHours !== null),
    ).toBe(true)
  })

  it('cites AEMET and a 30-year period', () => {
    const { attribution, period, source } = climateNormals
    expect(period.to - period.from + 1).toBe(30)
    expect(source).toContain('AEMET')
    expect(attribution).toContain('AEMET')
  })
})

describe('climate formatters', () => {
  it('rounds air temperature to whole degrees', () => {
    expect(formatAirTemperature(29.8)).toBe('30 °C')
    expect(formatTemperatureRange(29.8, 22.2)).toBe('30 / 22 °C')
  })

  it('keeps one decimal with a comma', () => {
    expect(formatOneDecimal(0.3)).toBe('0,3')
    expect(formatOneDecimal(4)).toBe('4,0')
  })
})

describe('climate formatters in English', () => {
  it('use the decimal point and keep the same rounding', () => {
    expect(formatOneDecimal(0.3, 'en')).toBe('0.3')
    expect(formatOneDecimal(10, 'en')).toBe('10.0')
    expect(formatAirTemperature(28.6, 'en')).toBe('29 °C')
    expect(formatTemperatureRange(29.8, 22.2, 'en')).toBe('30 / 22 °C')
    expect(formatWholeNumber(17.4, 'en')).toBe('17')
  })

  it('stay Spanish by default', () => {
    expect(formatOneDecimal(0.3)).toBe('0,3')
    expect(formatWholeNumber(17.4)).toBe('17')
  })
})
