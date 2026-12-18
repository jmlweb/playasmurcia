import { describe, expect, it } from 'vitest'

import beaches from '../../data/beaches.json'
import { getAccessRestriction, getSmokeFreeEntry } from './beach-notices'

const codes = new Set(beaches.map((beach) => beach.code))

describe('getSmokeFreeEntry', () => {
  it('lists the 16 spaces of the regional network against real beach codes', () => {
    const listed = beaches.filter((beach) => getSmokeFreeEntry(beach.code))
    expect(listed).toHaveLength(16)
  })

  it('records the stretch when only part of the beach is covered', () => {
    expect(getSmokeFreeEntry('533')?.stretch).toBe('la zona deportiva')
    expect(getSmokeFreeEntry('581')?.stretch).toBeUndefined()
    expect(getSmokeFreeEntry('000')).toBeUndefined()
  })
})

describe('getAccessRestriction', () => {
  it('covers every Calblanque, Calnegre and Cuatro Calas beach with a sourced rule', () => {
    const affected = beaches.filter((beach) =>
      ['calblanque', 'puntas-de-calnegre', 'cuatro-calas'].includes(
        beach.zone ?? '',
      ),
    )
    affected.forEach((beach) => {
      const rule = getAccessRestriction(beach.code)
      expect(rule?.year, beach.name).toBe(2026)
      expect(rule?.sourceUrl, beach.name).toMatch(/^https:\/\//)
    })
  })

  it('only names beach codes that exist', () => {
    const restricted = beaches.filter((beach) =>
      getAccessRestriction(beach.code),
    )
    expect(restricted.length).toBe(23)
    restricted.forEach((beach) => {
      expect(codes.has(beach.code)).toBe(true)
    })
  })
})

describe('beach notices in English', () => {
  it('translates the covered stretch and keeps whole-beach entries as they are', () => {
    expect(getSmokeFreeEntry('533', 'en')?.stretch).toBe('the sports area')
    expect(getSmokeFreeEntry('581', 'en')).toEqual(getSmokeFreeEntry('581'))
    expect(getSmokeFreeEntry('000', 'en')).toBeUndefined()
  })

  it('translates the access rule and keeps its year, links and numbers', () => {
    const spanish = getAccessRestriction('516')
    const english = getAccessRestriction('516', 'en')
    expect(english?.summary).toContain('motor vehicles cannot enter')
    expect(english?.shuttle).toContain('every 15 minutes, €3 return')
    expect(english?.sourceLabel).toBe(
      'Order of 25 March 2026 (BORM no. 75, 1 April 2026)',
    )
    expect(english?.year).toBe(spanish?.year)
    expect(english?.sourceUrl).toBe(spanish?.sourceUrl)
    expect(english?.shuttleSourceUrl).toBe(spanish?.shuttleSourceUrl)
    // Every figure of the Spanish text survives the translation
    const numbers = (text: string | undefined) =>
      [...(text?.match(/\d+(?::\d+)?/g) ?? [])].sort()
    beaches.forEach((beach) => {
      const es = getAccessRestriction(beach.code)
      const en = getAccessRestriction(beach.code, 'en')
      expect(numbers(en?.summary), beach.name).toEqual(numbers(es?.summary))
      expect(numbers(en?.shuttle), beach.name).toEqual(numbers(es?.shuttle))
    })
  })

  it('adds no shuttle to a rule that has none', () => {
    expect(getAccessRestriction('566', 'en')?.shuttle).toBeUndefined()
    expect(getAccessRestriction('000', 'en')).toBeUndefined()
  })
})
