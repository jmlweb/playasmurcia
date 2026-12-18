import { describe, expect, it } from 'vitest'

import { LOCALES } from '@/i18n/locale'
import { fiestaCopy, fiestaCopyId } from '@/i18n/messages/fiestas'

import municipalities from '../../data/municipalities.json'
import {
  factSources,
  fiestaLevelMessages,
  formatEurPerM2,
  formatEuros,
  formatFactDate,
  formatFactPeriod,
  formatPercent,
  formatPopulation,
  FactMetric,
  getFactComparison,
  getFactSources,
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
      expect(fiesta.months.length).toBeGreaterThan(0)
      for (const month of fiesta.months) {
        expect(Number.isInteger(month) && month >= 1 && month <= 12).toBe(true)
      }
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

describe('English formatters', () => {
  it('groups thousands with a comma and uses a decimal point', () => {
    expect(formatPopulation(20408, 'en')).toBe('20,408')
    expect(formatEurPerM2(1952.8, 'en')).toBe('€1,952.8/m²')
    expect(formatEuros(13902, 'en')).toBe('€13,902')
    expect(formatPercent(2.27, 'en')).toBe('2.27%')
  })

  it('writes dates and periods in English', () => {
    expect(formatFactDate('2026-10-18', 'en')).toBe('18 October 2026')
    expect(
      summerHealthPeriod({ from: '2026-06-26', until: '2026-10-18' }, 'en'),
    ).toBe('From 26 June 2026 to 18 October 2026')
    expect(summerHealthPeriod({ until: '2026-09-01' }, 'en')).toBe(
      'Until 1 September 2026',
    )
    expect(summerHealthPeriod({ from: '2026-06-26' }, 'en')).toBe(
      'From 26 June 2026',
    )
    expect(summerHealthPeriod({}, 'en')).toBeUndefined()
  })
})

describe('formatFactPeriod', () => {
  it('leaves the Spanish text untouched', () => {
    expect(formatFactPeriod('2.º trimestre de 2026')).toBe(
      '2.º trimestre de 2026',
    )
    expect(formatFactPeriod('mayo de 2026', 'es')).toBe('mayo de 2026')
  })

  it('rewrites quarters and months in English', () => {
    expect(formatFactPeriod('2.º trimestre de 2026', 'en')).toBe('Q2 2026')
    expect(formatFactPeriod('mayo de 2026', 'en')).toBe('May 2026')
    expect(formatFactPeriod('septiembre de 2026', 'en')).toBe('September 2026')
  })

  it('returns text in an unknown shape unchanged', () => {
    expect(formatFactPeriod('verano de 2026', 'en')).toBe('verano de 2026')
  })
})

describe('English facts', () => {
  it('keeps every figure and translates the periods', () => {
    municipalities.forEach(({ id }) => {
      const spanish = getMunicipalityFacts(id)
      const english = getMunicipalityFacts(id, 'en')
      expect(english.population).toEqual(spanish.population)
      expect(english.income).toEqual(spanish.income)
      expect(english.touristOffices).toEqual(spanish.touristOffices)
      expect(english.fiestas).toEqual(spanish.fiestas)
      expect(english.touristHousing?.period).toBe('May 2026')
      expect(english.touristHousing?.homes).toBe(spanish.touristHousing?.homes)
      expect(english.appraisedValue?.eurPerM2).toBe(
        spanish.appraisedValue?.eurPerM2,
      )
      if (english.appraisedValue) {
        expect(english.appraisedValue.quarter).toBe('Q2 2026')
      }
    })
  })

  it('translates every urgent-care point and keeps its dates', () => {
    municipalities.forEach(({ id }) => {
      const spanish = getMunicipalityFacts(id).summerHealth
      const english = getMunicipalityFacts(id, 'en').summerHealth
      expect(english).toHaveLength(spanish.length)
      english.forEach((point, index) => {
        expect(point.detail).not.toBe(spanish[index]?.detail)
        expect(point.from).toBe(spanish[index]?.from)
        expect(point.until).toBe(spanish[index]?.until)
      })
    })
    expect(getMunicipalityFacts('30902', 'en').summerHealth[0]).toEqual({
      name: 'Los Alcázares UME',
      detail:
        'Mobile emergency unit with a doctor, a nurse and two technicians.',
      from: '2026-06-26',
      until: '2026-10-18',
    })
  })

  it('translates the source lines and keeps links and numbers', () => {
    const english = getFactSources('en')
    expect(getFactSources()).toEqual(factSources)
    expect(english.fiestas.updated).toBe('September 2026')
    expect(english.income.note).toMatch(/^Since the 2023 ADRH edition/)
    expect(english.touristHousing.releaseFrequency).toMatch(/^Twice a year/)
    expect(english.summerHealth.label).toContain(
      'press release of 30 June 2026',
    )
    expect(english.income.url).toBe(factSources.income.url)
    expect(english.income.nationalAverage).toBe(
      factSources.income.nationalAverage,
    )
    expect(english.regionalAppraisedValue).toBe(
      factSources.regionalAppraisedValue,
    )
    expect(english.summerHealth.planEndsOn).toBe(
      factSources.summerHealth.planEndsOn,
    )
  })

  it('labels the fiesta levels in English', () => {
    expect(fiestaLevelMessages.en.internacional).toBe(
      'International Tourist Interest',
    )
  })
})

describe('getFactComparison', () => {
  it('orders the municipalities from the highest figure to the lowest', () => {
    const rows = getFactComparison(FactMetric.POPULATION)
    expect(rows).toHaveLength(municipalities.length)
    expect(rows[0]).toEqual({
      ineCode: '30016',
      name: 'Cartagena',
      value: 220704,
    })
    expect(rows.map((row) => row.value)).toEqual(
      rows.map((row) => row.value).sort((a, b) => b - a),
    )
  })

  it('leaves out the municipalities that lack the figure', () => {
    expect(
      getFactComparison(FactMetric.APPRAISED_VALUE).map((row) => row.name),
    ).toEqual(['San Javier', 'Mazarrón', 'Cartagena', 'Águilas', 'Lorca'])
  })

  it('compares tourist dwellings by their share of the housing stock', () => {
    expect(
      getFactComparison(FactMetric.TOURIST_HOUSING_SHARE).slice(0, 2),
    ).toEqual([
      { ineCode: '30902', name: 'Los Alcázares', value: 2.27 },
      { ineCode: '30035', name: 'San Javier', value: 2.27 },
    ])
  })
})

describe('fiesta copy', () => {
  it('describes every fiesta in both languages', () => {
    const ids = municipalities.flatMap(({ id }) =>
      getMunicipalityFacts(id).fiestas.map((fiesta) =>
        fiestaCopyId(id, fiesta.name),
      ),
    )
    for (const locale of LOCALES) {
      expect(Object.keys(fiestaCopy[locale]).sort()).toEqual(ids.sort())
    }
  })
})
