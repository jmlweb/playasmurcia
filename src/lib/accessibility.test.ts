import { describe, expect, it } from 'vitest'

import accessibility from '../../data/accessibility.json'
import beaches from '../../data/beaches.json'
import services from '../../data/services.json'
import { getAccessibilitySheet, getAccessibilitySource } from './accessibility'
import { explainAccessibilityCategory } from './accessibility-format'

const ASSISTED_BATHING = services.findIndex((s) => s.id === 'assisted-bathing')

describe('getAccessibilitySheet', () => {
  it('cites a 2026 ITREM sheet for every entry', () => {
    const codes = beaches
      .map((beach) => beach.code)
      .filter((code) => getAccessibilitySheet(code))
    expect(codes.length).toBeGreaterThan(60)
    codes.forEach((code) => {
      const sheet = getAccessibilitySheet(code)
      expect(sheet?.year, code).toBe(2026)
      expect(sheet?.sourceUrl, code).toContain(`playa-${code}/`)
    })
  })

  it('marks staff-assisted bathing as the assisted-bathing service', () => {
    expect(ASSISTED_BATHING).toBeGreaterThan(0)
    beaches.forEach((beach) => {
      const staff =
        getAccessibilitySheet(beach.code)?.assistedBathing === 'staff'
      expect(
        (beach.services as number[]).includes(ASSISTED_BATHING),
        beach.name,
      ).toBe(staff)
    })
  })

  it('reads La Colonia as staff-assisted with two chairs and an in-sea zone', () => {
    const sheet = getAccessibilitySheet('612')
    expect(sheet?.assistedBathing).toBe('staff')
    expect(sheet?.amphibiousChairs).toBe(2)
    expect(sheet?.adaptedBathingZone).toBe(true)
    expect(sheet?.season).toContain('01/07/26')
  })
})

describe('getAccessibilitySheet in English', () => {
  it('words the category and the hours in English and keeps the facts', () => {
    const spanish = getAccessibilitySheet('612')
    const english = getAccessibilitySheet('612', 'en')
    expect(english?.category).toBe(
      'practicable, equipped, with assisted bathing',
    )
    expect(english?.hours).toBe(
      'Weekends in June and 1 July to 15 September: 11:30–19:30',
    )
    expect(english?.amphibiousChairs).toBe(spanish?.amphibiousChairs)
    expect(english?.season).toBe(spanish?.season)
    expect(english?.sourceUrl).toBe(spanish?.sourceUrl)
  })

  it('leaves the Spanish sheet untouched', () => {
    expect(getAccessibilitySheet('612', 'es')).toBe(
      getAccessibilitySheet('612'),
    )
    expect(getAccessibilitySheet('612')?.category).toBe(
      accessibility.values['612'].category,
    )
  })

  it('gives every English category the reading its Spanish source gets', () => {
    Object.keys(accessibility.values).forEach((code) => {
      const spanish = getAccessibilitySheet(code)
      const english = getAccessibilitySheet(code, 'en')
      expect(english?.category, code).not.toBe(spanish?.category)
      // Same number of sentences: the English terms hit the same rules
      const sentences = (text: string | undefined) => text?.split('. ').length
      expect(
        sentences(explainAccessibilityCategory(english?.category ?? '', 'en')),
        code,
      ).toBe(sentences(explainAccessibilityCategory(spanish?.category ?? '')))
    })
  })

  it('has no Spanish words left in the English hours', () => {
    Object.keys(accessibility.values).forEach((code) => {
      expect(getAccessibilitySheet(code, 'en')?.hours ?? '', code).not.toMatch(
        /\b(junio|julio|agosto|septiembre|mayo|baño|zona|fines|lunes|domingo|horario|calendario)\b/i,
      )
    })
  })
})

describe('getAccessibilitySource', () => {
  it('writes the consultation date in the given language', () => {
    expect(getAccessibilitySource().fetchedOnText).toMatch(
      /^\d{1,2} de [a-z]+ de \d{4}$/,
    )
    expect(getAccessibilitySource('en').fetchedOnText).toMatch(
      /^\d{1,2} [A-Z][a-z]+ \d{4}$/,
    )
  })
})
