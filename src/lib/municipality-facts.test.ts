import { describe, expect, it } from 'vitest'

import municipalities from '../../data/municipalities.json'
import {
  formatEurPerM2,
  formatEuros,
  formatPercent,
  formatPopulation,
  getMunicipalityFacts,
  summerHealthPeriod,
} from './municipality-facts'

describe('getMunicipalityFacts', () => {
  it('has a population with its year for all municipalities', () => {
    municipalities.forEach(({ id }) => {
      expect(getMunicipalityFacts(id).population?.year).toBe(2025)
    })
  })

  it('has an appraised value only for the five municipalities in the table', () => {
    const withValue = municipalities
      .filter(({ id }) => getMunicipalityFacts(id).appraisedValue)
      .map(({ name }) => name)
      .sort()
    expect(withValue).toEqual(
      ['Cartagena', 'Lorca', 'Mazarrón', 'San Javier', 'Águilas'].sort(),
    )
  })

  it('has income and tourist housing for all municipalities', () => {
    municipalities.forEach(({ id }) => {
      const facts = getMunicipalityFacts(id)
      expect(facts.income?.year).toBe(2024)
      expect(facts.touristHousing?.period).toBe('mayo de 2026')
      expect(facts.touristHousing?.beds).toBeGreaterThan(0)
    })
  })

  it('returns nothing for a missing figure', () => {
    const facts = getMunicipalityFacts('30036')
    expect(facts.appraisedValue).toBeUndefined()
    expect(getMunicipalityFacts('00000')).toEqual({
      touristOffices: [],
      summerHealth: [],
      fiestas: [],
    })
  })
})

describe('formatters', () => {
  it('uses thousands separators even for four digits', () => {
    expect(formatPopulation(20408)).toBe('20.408')
    expect(formatEurPerM2(1952.8)).toBe('1.952,8 €/m²')
  })
})

describe('formatEuros and formatPercent', () => {
  it('groups thousands and uses the Spanish decimal comma', () => {
    expect(formatEuros(13902)).toBe('13.902 €')
    expect(formatPercent(2.27)).toBe('2,27 %')
    expect(formatPercent(1)).toBe('1,00 %')
  })
})

describe('summerHealthPeriod', () => {
  it('writes only the dates the source gives', () => {
    expect(
      summerHealthPeriod({ from: '2026-06-26', until: '2026-10-18' }),
    ).toBe('Del 26 de junio de 2026 al 18 de octubre de 2026')
    expect(summerHealthPeriod({ until: '2026-09-01' })).toBe(
      'Hasta el 1 de septiembre de 2026',
    )
    expect(summerHealthPeriod({})).toBeUndefined()
  })
})

describe('summer health points', () => {
  it('gives every coastal municipality at least one point with a name and a detail', () => {
    for (const ineCode of [
      '30003',
      '30016',
      '30024',
      '30026',
      '30035',
      '30036',
      '30041',
      '30902',
    ]) {
      const { summerHealth } = getMunicipalityFacts(ineCode)
      expect(summerHealth.length).toBeGreaterThan(0)
      for (const point of summerHealth) {
        expect(point.name.trim()).not.toBe('')
        expect(point.detail.trim()).not.toBe('')
      }
    }
  })
})

describe('fiestas', () => {
  it('gives every fiesta a known level and an official gazette link', () => {
    const fiestas = municipalities.flatMap(
      ({ id }) => getMunicipalityFacts(id).fiestas,
    )
    expect(fiestas).toHaveLength(15)
    for (const fiesta of fiestas) {
      expect(['internacional', 'nacional', 'regional']).toContain(fiesta.level)
      expect(fiesta.reference).toMatch(
        /^(BOE|BORM) n\.º \d+, \d{1,2}-\d{2}-\d{4}$/,
      )
      expect(fiesta.referenceUrl).toMatch(
        /^https:\/\/www\.(boe\.es\/buscar\/doc\.php\?id=BOE-A-\d{4}-\d+|borm\.es\/services\/anuncio\/\d+\/pdf)$/,
      )
    }
  })

  it('lists none for Mazarrón', () => {
    expect(getMunicipalityFacts('30026').fiestas).toEqual([])
  })
})
