import { describe, expect, it } from 'vitest'

import beaches from '../../data/beaches.json'
import lifeguardSeasons from '../../data/lifeguard-seasons.json'
import {
  formatLifeguardPeriod,
  getLifeguardSeason,
  lifeguardSeasonSource,
} from './lifeguard-season'

const HOURS = /^\d{2}:\d{2}–\d{2}:\d{2}$/
const beachCodes = new Set(beaches.map((beach) => beach.code))

describe('lifeguard seasons data', () => {
  it('keys every season by a beach code that exists', () => {
    const codes = Object.keys(lifeguardSeasons.values)
    expect(codes.length).toBeGreaterThan(70)
    expect(codes.filter((code) => !beachCodes.has(code))).toEqual([])
  })

  it('gives every season at least one dated period with well-formed hours', () => {
    Object.entries(lifeguardSeasons.values).forEach(([code, season]) => {
      expect(season.periods.length, code).toBeGreaterThan(0)
      season.periods.forEach((period) => {
        expect(period.dates.trim(), code).not.toBe('')
        if ('hours' in period) expect(period.hours, code).toMatch(HOURS)
      })
    })
  })

  it('cites the year of the operativo', () => {
    expect(lifeguardSeasonSource.year).toBe(2026)
    expect(lifeguardSeasonSource.label).toContain('2026')
  })
})

describe('getLifeguardSeason', () => {
  it('reads the three Águilas seasons of La Colonia', () => {
    expect(getLifeguardSeason('612')?.periods).toEqual([
      {
        dates: 'Fines de semana de junio y días 8 y 9 de junio',
        hours: '11:30–19:30',
      },
      { dates: 'Del 1 de julio al 31 de agosto', hours: '11:30–19:30' },
      { dates: 'Del 1 al 13 de septiembre', hours: '11:30–19:30' },
    ])
  })

  it('returns nothing for a beach the annex does not list', () => {
    expect(getLifeguardSeason('575')).toBeUndefined()
  })
})

describe('formatLifeguardPeriod', () => {
  it('joins dates and hours', () => {
    expect(
      formatLifeguardPeriod({ dates: 'Julio y agosto', hours: '11:30–19:30' }),
    ).toBe('Julio y agosto: 11:30–19:30')
  })

  it('shows only the dates when the annex gives no hours', () => {
    expect(formatLifeguardPeriod({ dates: 'Semana Santa' })).toBe(
      'Semana Santa',
    )
  })
})
