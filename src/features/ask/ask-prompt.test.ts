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
