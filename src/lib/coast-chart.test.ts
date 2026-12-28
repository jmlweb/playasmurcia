import { describe, expect, it } from 'vitest'

import type { Beach, Municipality } from '@/types/beach'

import { buildCoastChart, formatDegrees } from './coast-chart'

const municipalities: Municipality[] = [
  { id: '30003', name: 'Águilas' },
  { id: '30036', name: 'San Pedro del Pinatar' },
  { id: '30041', name: 'La Unión' },
]

const beach = (
  code: string,
  municipality: number,
  coordinates: [number, number],
) => ({ code, name: `Playa ${code}`, municipality, coordinates }) as Beach

const beaches = [
  beach('a', 0, [37.4, -1.6]),
  beach('b', 0, [37.5, -1.5]),
  beach('c', 1, [37.8, -0.75]),
]

describe('formatDegrees', () => {
  it('writes degrees and minutes with the Spanish hemisphere letter', () => {
    expect(formatDegrees(37.5, 'lat')).toBe('37° 30′ N')
    expect(formatDegrees(-1.25, 'lon')).toBe('1° 15′ O')
    expect(formatDegrees(-1, 'lon')).toBe('1° 00′ O')
  })

  it('writes W for west in English', () => {
    expect(formatDegrees(-1.25, 'lon', 'en')).toBe('1° 15′ W')
    expect(formatDegrees(37.5, 'lat', 'en')).toBe('37° 30′ N')
  })
})

describe('buildCoastChart', () => {
  it('names the seas and the meridians in the page language', () => {
    const spanish = buildCoastChart(beaches, municipalities)
    const english = buildCoastChart(beaches, municipalities, 'en')
    expect(spanish?.seas.map(({ name }) => name)).toEqual([
      'Mar Menor',
      'Mar Mediterráneo',
    ])
    expect(english?.seas.map(({ name }) => name)).toEqual([
      'Mar Menor',
      'Mediterranean Sea',
    ])
    expect(spanish?.meridians.every(({ label }) => label.endsWith('O'))).toBe(
      true,
    )
    expect(english?.meridians.every(({ label }) => label.endsWith('W'))).toBe(
      true,
    )
    expect(english?.municipalities).toEqual(spanish?.municipalities)
  })

  it('returns nothing without beaches', () => {
    expect(buildCoastChart([], municipalities)).toBeUndefined()
  })

  it('puts west on the left and north on top, inside the chart', () => {
    const chart = buildCoastChart(beaches, municipalities)
    const [west, , northEast] = chart?.beaches ?? []
    expect(west!.x).toBeLessThan(northEast!.x)
    expect(northEast!.y).toBeLessThan(west!.y)
    for (const point of chart?.beaches ?? []) {
      expect(point.x).toBeGreaterThan(0)
      expect(point.x).toBeLessThan(chart?.width ?? 0)
      expect(point.y).toBeGreaterThan(0)
      expect(point.y).toBeLessThan(chart?.height ?? 0)
    }
  })

  it('keys each beach by its municipality slug', () => {
    const chart = buildCoastChart(beaches, municipalities)
    expect(chart?.beaches.map((point) => point.municipality)).toEqual([
      'aguilas',
      'aguilas',
      'san-pedro-del-pinatar',
    ])
  })

  it('labels a municipality at the mean of its beaches and skips empty ones', () => {
    const chart = buildCoastChart(beaches, municipalities)
    const [a, b] = chart?.beaches ?? []
    expect(chart?.municipalities.map((label) => label.slug)).toEqual([
      'aguilas',
      'san-pedro-del-pinatar',
    ])
    expect(chart?.municipalities[0]).toMatchObject({
      name: 'Águilas',
      beachCount: 2,
    })
    expect(chart?.municipalities[0]?.x).toBeCloseTo((a!.x + b!.x) / 2, 0)
  })

  it('draws the graticule every quarter degree inside the extent', () => {
    const chart = buildCoastChart(beaches, municipalities)
    expect(chart?.meridians.map((line) => line.label)).toEqual([
      '1° 30′ O',
      '1° 15′ O',
      '1° 00′ O',
      '0° 45′ O',
    ])
    expect(chart?.parallels.map((line) => line.label)).toEqual([
      '37° 30′ N',
      '37° 45′ N',
    ])
  })

  it('sizes the scale bar to ten kilometres of latitude', () => {
    const chart = buildCoastChart(beaches, municipalities)
    const [south, north] = [chart?.beaches[0], chart?.beaches[1]]
    // 0.1° of latitude is 11.132 km
    const unitsPerKm = ((south?.y ?? 0) - (north?.y ?? 0)) / 11.132
    expect(chart?.scaleBar.length).toBeCloseTo(unitsPerKm * 10, 0)
    expect(chart?.scaleBar.label).toBe('10 km')
  })
})
