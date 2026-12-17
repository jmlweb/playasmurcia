import { describe, expect, it, vi } from 'vitest'

import { answerQuestion } from './answer-question'
import { testBeach, testCatalog } from './test-catalog'

const beaches = [
  testBeach({ code: 'a', name: 'Cala Cortina', tags: [0], dogFriendly: true }),
  testBeach({ code: 'b', name: 'Playa de Levante', municipality: 1 }),
]
const deps = { catalog: testCatalog, beaches }

describe('answerQuestion', () => {
  it('uses the model answer, resolved to explorer filters', async () => {
    const askModel = vi.fn(async () => ({ tags: ['Calas'], dogFriendly: true }))
    await expect(
      answerQuestion('cala con perro', { ...deps, askModel }),
    ).resolves.toEqual({
      search: { tags: [0], dogFriendly: true },
      total: 1,
      source: 'model',
    })
    expect(askModel).toHaveBeenCalledWith('cala con perro')
  })

  it('drops values the catalog does not have', async () => {
    const askModel = async () => ({
      municipality: 'Cartagena',
      tags: ['Volcánica'],
      occupancy: 'empty',
      dogFriendly: 'yes',
    })
    const answer = await answerQuestion('x', { ...deps, askModel })
    expect(answer.search).toEqual({ municipality: [0] })
  })

  it('drops a name filter that hides every result', async () => {
    const askModel = async () => ({ query: 'bonita', municipality: 'Águilas' })
    await expect(
      answerQuestion('playa bonita en Águilas', { ...deps, askModel }),
    ).resolves.toEqual({
      search: { municipality: [1] },
      total: 1,
      source: 'model',
    })
  })

  it('falls back to the rules when the model fails', async () => {
    const logged = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined)
    const askModel = async () => {
      throw new Error('timeout')
    }
    await expect(
      answerQuestion('cala con perro', { ...deps, askModel }),
    ).resolves.toEqual({
      search: { tags: [0], dogFriendly: true },
      total: 1,
      source: 'rules',
    })
    expect(logged).toHaveBeenCalledOnce()
    logged.mockRestore()
  })

  it('falls back to the rules when the model finds no filter', async () => {
    const answer = await answerQuestion('cala', {
      ...deps,
      askModel: async () => ({}),
    })
    expect(answer).toEqual({ search: { tags: [0] }, total: 1, source: 'rules' })
  })

  it('falls back to the rules when the model filters match no beach', async () => {
    const askModel = async () => ({ municipality: 'Águilas', tags: ['Calas'] })
    const answer = await answerQuestion('cala', { ...deps, askModel })
    expect(answer.source).toBe('rules')
  })

  it('answers without a model', async () => {
    await expect(answerQuestion('Levante', deps)).resolves.toEqual({
      search: { q: 'Levante' },
      total: 1,
      source: 'rules',
    })
  })
})

describe('answerQuestion on an English page', () => {
  const askModel = async () => ({ query: 'Cortina cove' })

  it('matches a beach name written with English words', async () => {
    await expect(
      answerQuestion('Cortina cove', { ...deps, askModel, locale: 'en' }),
    ).resolves.toEqual({
      search: { q: 'Cortina cove' },
      total: 1,
      source: 'model',
    })
  })

  it('leaves the same name to the rules on a Spanish page', async () => {
    const answer = await answerQuestion('Cortina cove', { ...deps, askModel })
    expect(answer).toEqual({ search: { tags: [0] }, total: 1, source: 'rules' })
  })
})
