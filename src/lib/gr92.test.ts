import { describe, expect, it } from 'vitest'

import beaches from '../../data/beaches.json'
import {
  formatStageKm,
  getGr92,
  getGr92Note,
  gr92,
  gr92BeachCodes,
  gr92BeachStage,
  splitStageRoute,
} from './gr92'

describe('gr92', () => {
  it('has the nine stages of the guide, adding up to almost 180 km', () => {
    expect(gr92.stages.map(({ number }) => number)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9,
    ])
    const total = gr92.stages.reduce((sum, { km }) => sum + km, 0)
    expect(total).toBeCloseTo(179.55, 2)
    expect(gr92.lengthText).toBe('casi 180 km')
  })

  it('never publishes the unsourced 163 km figure', () => {
    expect(JSON.stringify(gr92)).not.toContain('163')
  })

  it('has a note for every listed beach, and every listed beach exists', () => {
    const codes = new Set(beaches.map(({ code }) => code))
    for (const code of gr92BeachCodes) {
      expect(codes.has(code)).toBe(true)
      expect(getGr92Note(code)).toMatch(/etapa \d/)
    }
    expect(getGr92Note('000')).toBeUndefined()
  })
})

describe('formatStageKm', () => {
  it('uses the Spanish decimal comma', () => {
    expect(formatStageKm(10.75)).toBe('10,75 km')
    expect(formatStageKm(14.6)).toBe('14,6 km')
  })
})

describe('splitStageRoute', () => {
  it('separates each point from the locality in parentheses', () => {
    expect(
      splitStageRoute(
        'Playa El Arenal (Los Urrutias, Cartagena) – Cabo de Palos – Portmán',
      ),
    ).toEqual([
      { name: 'Playa El Arenal', locality: 'Los Urrutias, Cartagena' },
      { name: 'Cabo de Palos', locality: undefined },
      { name: 'Portmán', locality: undefined },
    ])
  })

  it('gives every stage a start and an end', () => {
    for (const stage of gr92.stages) {
      expect(splitStageRoute(stage.route).length).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('gr92BeachStage', () => {
  it('places every listed beach on a stage its note names', () => {
    for (const code of gr92BeachCodes) {
      expect(getGr92Note(code)).toContain(String(gr92BeachStage[code]))
    }
  })
})

describe('English GR-92 copy', () => {
  const english = getGr92('en')

  it('translates the prose and keeps the figures', () => {
    expect(english.lengthText).toBe('almost 180 km')
    expect(english.start).toBe('Playa del Mojón, in San Pedro del Pinatar')
    expect(english.end).toBe('Cala Cerrada, in Águilas')
    expect(english.source.label).toContain('«Aventuras al aire libre»')
    expect(english.source.url).toBe(gr92.source.url)
    expect(
      english.stages.map(({ route: _route, ...figures }) => figures),
    ).toEqual(gr92.stages.map(({ route: _route, ...figures }) => figures))
  })

  it('keeps the points and place names of every stage', () => {
    english.stages.forEach((stage, index) => {
      const points = splitStageRoute(stage.route)
      const spanish = splitStageRoute(gr92.stages[index]!.route)
      expect(points.length, String(stage.number)).toBe(spanish.length)
      expect(stage.route, String(stage.number)).not.toContain(' y ')
      expect(points.at(-1)?.locality).toBe(
        spanish.at(-1)?.locality?.replace(' y ', ' and '),
      )
    })
  })

  it('returns the Spanish trail by default', () => {
    expect(getGr92()).toBe(gr92)
  })

  it('has an English note for every listed beach, naming the same stage', () => {
    for (const code of gr92BeachCodes) {
      const note = getGr92Note(code, 'en')
      expect(note).toMatch(/[Ss]tage \d/)
      expect(note).toContain(String(gr92BeachStage[code]))
      expect(note).not.toBe(getGr92Note(code))
    }
    expect(getGr92Note('000', 'en')).toBeUndefined()
    expect(getGr92Note('constructor')).toBeUndefined()
  })

  it('writes stage lengths with a decimal point', () => {
    expect(formatStageKm(10.75, 'en')).toBe('10.75 km')
  })
})
