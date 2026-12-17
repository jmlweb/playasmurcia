import { describe, expect, it } from 'vitest'

import {
  ASK_MAX_LENGTH,
  buildAskSchema,
  buildAskSystemPrompt,
  parseAskInput,
} from './ask-prompt'
import { testCatalog } from './test-catalog'

describe('parseAskInput', () => {
  it('collapses whitespace and bounds the length', () => {
    expect(parseAskInput({ question: '  cala \n con   perro ' })).toEqual({
      question: 'cala con perro',
    })
    expect(
      parseAskInput({ question: 'a'.repeat(ASK_MAX_LENGTH + 50) }).question,
    ).toHaveLength(ASK_MAX_LENGTH)
  })

  it('reads anything else as an empty question', () => {
    expect(parseAskInput(undefined)).toEqual({ question: '' })
    expect(parseAskInput({ question: 42 })).toEqual({ question: '' })
  })
})

describe('buildAskSchema', () => {
  it('offers catalog names only, without activities every beach has', () => {
    const { properties } = buildAskSchema(testCatalog)
    expect(properties.municipality.enum).toEqual(['Cartagena', 'Águilas'])
    expect(properties.activities.items.enum).toEqual(['Windsurf', 'Buceo'])
    expect(properties).toMatchObject({ dogFriendly: { type: 'boolean' } })
  })
})

describe('buildAskSystemPrompt', () => {
  it('lists the catalog values the model may use', () => {
    const prompt = buildAskSystemPrompt(testCatalog)
    expect(prompt).toContain('Cartagena, Águilas')
    expect(prompt).toContain('Calas, Familiar, Puesta de sol')
  })
})

describe('buildAskSystemPrompt for English wishes', () => {
  it('tells the model the wish may be in English and maps English names', () => {
    const prompt = buildAskSystemPrompt(testCatalog)
    expect(prompt).toContain('The wish is in Spanish or English')
    expect(prompt).toContain('Showers = Duchas')
    expect(prompt).toContain('Beach bar = Chiringuito')
    expect(prompt).toContain('Coves = Calas')
    expect(prompt).toContain('Mediterranean Sea = Mar Mediterráneo')
  })

  it('leaves out names that are the same and activities every beach has', () => {
    const prompt = buildAskSystemPrompt(testCatalog)
    expect(prompt).not.toContain('Mar Menor = Mar Menor')
    expect(prompt).not.toContain('Swimming = Natación')
  })

  it('keeps the schema values Spanish', () => {
    const { properties } = buildAskSchema(testCatalog)
    expect(properties.tags.items.enum).toEqual([
      'Calas',
      'Familiar',
      'Puesta de sol',
    ])
    expect(properties.sea.enum).toEqual(['Mar Mediterráneo', 'Mar Menor'])
  })
})
