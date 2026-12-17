import { describe, expect, it } from 'vitest'

import {
  formatMonthName,
  formatSeaTemperature,
  seaTemperatureNormals,
} from './sea-temperature-normals'

describe('sea temperature normals data', () => {
  it('has one plausible Mediterranean value per month', () => {
    expect(seaTemperatureNormals.months).toHaveLength(12)
    seaTemperatureNormals.months.forEach((celsius) => {
      expect(celsius).toBeGreaterThan(10)
      expect(celsius).toBeLessThan(30)
    })
  })

  it('is coldest in winter and warmest in August', () => {
    const { months } = seaTemperatureNormals
    expect(months.indexOf(Math.max(...months))).toBe(7)
    expect(months.indexOf(Math.min(...months))).toBeLessThan(3)
  })

  it('cites the source and a 30-year period', () => {
    const { period, source, sourceUrl } = seaTemperatureNormals
    expect(period.to - period.from + 1).toBe(30)
    expect(source).toContain('Copernicus Marine')
    expect(sourceUrl).toMatch(/^https:\/\/doi\.org\//)
  })
})

describe('formatMonthName', () => {
  it('names months in Spanish from a zero-based index', () => {
    expect(formatMonthName(0)).toBe('enero')
    expect(formatMonthName(11)).toBe('diciembre')
  })
})

describe('formatSeaTemperature', () => {
  it('keeps one decimal with a comma', () => {
    expect(formatSeaTemperature(14.8)).toBe('14,8 °C')
    expect(formatSeaTemperature(22)).toBe('22,0 °C')
  })
})

describe('English formatting', () => {
  it('names months in English and uses a decimal point', () => {
    expect(formatMonthName(0, 'en')).toBe('January')
    expect(formatMonthName(7, 'en')).toBe('August')
    expect(formatSeaTemperature(14.8, 'en')).toBe('14.8 °C')
    expect(formatSeaTemperature(22, 'en')).toBe('22.0 °C')
  })
})
