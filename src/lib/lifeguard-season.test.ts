import { describe, expect, it } from 'vitest'

import beaches from '../../data/beaches.json'
import lifeguardSeasons from '../../data/lifeguard-seasons.json'
import {
  countEasterLifeguardedBeaches,
  countLifeguardedBeachesByMonth,
  formatLifeguardDates,
  formatLifeguardPeriod,
  getLifeguardSeason,
  getLifeguardSeasonSource,
  isEasterPeriod,
  lifeguardMonths,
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

describe('lifeguardMonths', () => {
  it.each([
    ['Del 1 de julio al 31 de agosto', [6, 7]],
    ['Del 1 de junio al 30 de septiembre', [5, 6, 7, 8]],
    ['Del 1 de septiembre al 15 de octubre', [8, 9]],
    ['Del 1 al 13 de septiembre', [8]],
    ['Julio y agosto', [6, 7]],
    ['Septiembre', [8]],
    ['1 y 3 de mayo', [4]],
    ['Fines de semana de junio y días 8 y 9 de junio', [5]],
  ])('reads "%s"', (dates, months) => {
    expect(lifeguardMonths(dates)).toEqual(months)
  })

  it('gives no month to Easter, even when the annex dates it', () => {
    expect(lifeguardMonths('Semana Santa')).toEqual([])
    expect(
      lifeguardMonths('Semana Santa, del 27 de marzo al 6 de abril'),
    ).toEqual([])
  })

  it('reads a month from every period of the annex that is not Easter', () => {
    const unread = Object.values(lifeguardSeasons.values)
      .flatMap((season) => season.periods.map((period) => period.dates))
      .filter((dates) => !isEasterPeriod(dates))
      .filter((dates) => lifeguardMonths(dates).length === 0)
    expect(unread).toEqual([])
  })
})

describe('countLifeguardedBeachesByMonth', () => {
  it('peaks in July and August and is empty in winter', () => {
    const counts = countLifeguardedBeachesByMonth()
    expect(counts).toHaveLength(12)
    expect(counts[6]).toBe(Math.max(...counts))
    expect(counts[7]).toBe(counts[6])
    expect(counts[0]).toBe(0)
    expect(counts[11]).toBe(0)
  })

  it('never counts more beaches than the annex lists', () => {
    const listed = Object.keys(lifeguardSeasons.values).length
    countLifeguardedBeachesByMonth().forEach((count) => {
      expect(count).toBeLessThanOrEqual(listed)
    })
    expect(countEasterLifeguardedBeaches()).toBeGreaterThan(0)
    expect(countEasterLifeguardedBeaches()).toBeLessThan(listed)
  })
})

describe('lifeguard dates in English', () => {
  it('rewrites the annex patterns', () => {
    const cases: [string, string][] = [
      ['Del 30 de mayo al 30 de junio', '30 May to 30 June'],
      ['Del 1 al 30 de septiembre', '1 to 30 September'],
      ['Semana Santa', 'Easter week'],
      [
        'Semana Santa, del 27 de marzo al 6 de abril',
        'Easter week, 27 March to 6 April',
      ],
      [
        'Semana Santa, del Viernes de Dolores al Domingo de Resurrección',
        'Easter week, from the Friday of Sorrows to Easter Sunday',
      ],
      ['Julio y agosto', 'July and August'],
      ['Septiembre', 'September'],
      ['1 y 3 de mayo', '1 and 3 May'],
      [
        'Fines de semana de junio y días 8 y 9 de junio',
        'Weekends in June and 8 and 9 June',
      ],
    ]
    cases.forEach(([spanish, english]) => {
      expect(formatLifeguardDates(spanish, 'en')).toBe(english)
      expect(formatLifeguardDates(spanish)).toBe(spanish)
    })
  })

  it('leaves no Spanish in any period of the annex and keeps its numbers', () => {
    Object.values(lifeguardSeasons.values)
      .flatMap((season) => season.periods)
      .forEach(({ dates }) => {
        const english = formatLifeguardDates(dates, 'en')
        expect(english, dates).not.toMatch(
          /\b(del?|al|y|días|fines|semana|santa|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/i,
        )
        expect(english.match(/\d+/g), dates).toEqual(dates.match(/\d+/g))
      })
  })

  it('joins the hours to the translated dates', () => {
    expect(
      formatLifeguardPeriod(
        { dates: 'Del 1 de julio al 31 de agosto', hours: '11:00–20:00' },
        'en',
      ),
    ).toBe('1 July to 31 August: 11:00–20:00')
  })

  it('translates the source label and keeps its link and year', () => {
    const english = getLifeguardSeasonSource('en')
    expect(english.label).toBe('2026 deployment of Plan COPLA')
    expect(english.url).toBe(lifeguardSeasonSource.url)
    expect(english.year).toBe(lifeguardSeasonSource.year)
    expect(getLifeguardSeasonSource()).toBe(lifeguardSeasonSource)
  })
})
