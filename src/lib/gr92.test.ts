import { describe, expect, it } from 'vitest'

import beaches from '../../data/beaches.json'
import { formatStageKm, getGr92Note, gr92, gr92BeachCodes } from './gr92'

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
