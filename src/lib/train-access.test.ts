import { describe, expect, it } from 'vitest'

import beaches from '../../data/beaches.json'
import { formatWalkDistance, getTrainAccess, trainLine } from './train-access'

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
