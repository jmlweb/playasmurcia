import { describe, expect, it } from 'vitest'

import beaches from '../../data/beaches.json'
import {
  formatTimetableDate,
  formatWalkDistance,
  getTrainAccess,
  getTrainLine,
  trainLine,
} from './train-access'

describe('train access', () => {
  it('covers only existing beaches and gives each a station and a distance', () => {
    const codes = new Set(beaches.map(({ code }) => code))
    for (const code of ['684', '530']) {
      expect(codes.has(code)).toBe(true)
      const access = getTrainAccess(code)
      expect(access?.station).toBe('Los Nietos Pescadería')
      expect(access?.distanceMeters).toBeGreaterThan(0)
    }
    expect(getTrainAccess('648')).toBeUndefined()
  })

  it('carries a timetable period, so the frequency reads as dated', () => {
    expect(trainLine.timetableFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(trainLine.timetableUntil > trainLine.timetableFrom).toBe(true)
    expect(trainLine.stationCount).toBe(15)
  })
})

describe('formatWalkDistance', () => {
  it('rounds, and switches to kilometres with a decimal comma', () => {
    expect(formatWalkDistance(285)).toBe('unos 300 m')
    expect(formatWalkDistance(1586)).toBe('unos 1,6 km')
  })
})

describe('train access in English', () => {
  it('uses "about" and a decimal point', () => {
    expect(formatWalkDistance(285, 'en')).toBe('about 300 m')
    expect(formatWalkDistance(1586, 'en')).toBe('about 1.6 km')
  })

  it('writes the timetable dates in each language', () => {
    expect(formatTimetableDate('2026-12-08')).toBe('8 de diciembre de 2026')
    expect(formatTimetableDate('2026-12-08', 'en')).toBe('8 December 2026')
  })

  it('translates the line name and the source labels, not the figures', () => {
    const english = getTrainLine('en')
    expect(english.name).toBe(
      'Cercanías Cartagena, line 1 (Cartagena–Los Nietos)',
    )
    expect(english.map.label).toContain('map (September 2025)')
    expect(english.map.url).toBe(trainLine.map.url)
    expect(english.timetable.url).toBe(trainLine.timetable.url)
    expect(english.stationCount).toBe(trainLine.stationCount)
    expect(getTrainLine()).toBe(trainLine)
  })
})
