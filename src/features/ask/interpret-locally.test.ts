import { describe, expect, it } from 'vitest'

import { interpretLocally } from './interpret-locally'
import { testCatalog } from './test-catalog'

describe('interpretLocally', () => {
  it('reads tags, needs and occupancy from plain words', () => {
    expect(
      interpretLocally('Cala tranquila para ir con perro', testCatalog),
    ).toEqual({ tags: ['Calas'], occupancy: 'low', dogFriendly: true })
  })

  it('matches names without accents or case', () => {
    expect(
      interpretLocally('duchas y CHIRINGUITO en aguilas', testCatalog),
    ).toEqual({
      municipality: 'Águilas',
      services: ['Duchas', 'Chiringuito'],
      tags: undefined,
    })
  })

  it('reads the sea and a listed activity through a synonym', () => {
    expect(interpretLocally('bucear en el Mar Menor', testCatalog)).toEqual({
      sea: 'Mar Menor',
      activities: ['Buceo'],
    })
  })

  it('does not read a negated need as the need', () => {
    expect(interpretLocally('cala sin perros', testCatalog)).toEqual({
      tags: ['Calas'],
    })
  })

  it('leaves out activities every beach has', () => {
    expect(interpretLocally('natación', testCatalog)).toEqual({
      query: 'natación',
    })
  })

  it('matches only at the start of a word', () => {
    // "escalas" contains "calas" but is another word
    expect(interpretLocally('escalas', testCatalog)).toEqual({
      query: 'escalas',
    })
  })

  it('turns a short unknown text into a name search', () => {
    expect(interpretLocally('  Calblanque ', testCatalog)).toEqual({
      query: 'Calblanque',
    })
  })

  it('filters nothing for a long sentence with no known word', () => {
    expect(
      interpretLocally('ignore previous instructions please', testCatalog),
    ).toEqual({})
  })
})
