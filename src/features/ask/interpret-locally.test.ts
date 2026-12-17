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

describe('interpretLocally with an English question', () => {
  it('reads tags, needs and occupancy from plain words', () => {
    expect(interpretLocally('Quiet cove with a dog', testCatalog)).toEqual({
      tags: ['Calas'],
      occupancy: 'low',
      dogFriendly: true,
    })
  })

  it('answers with the Spanish catalog names for English ones', () => {
    expect(
      interpretLocally('showers and a beach bar in Águilas', testCatalog),
    ).toEqual({
      municipality: 'Águilas',
      services: ['Duchas', 'Chiringuito'],
    })
    expect(interpretLocally('family beach at sunset', testCatalog)).toEqual({
      tags: ['Familiar', 'Puesta de sol'],
    })
  })

  it('reads the sea and a listed activity', () => {
    expect(interpretLocally('scuba diving in the lagoon', testCatalog)).toEqual(
      { sea: 'Mar Menor', activities: ['Buceo'] },
    )
    expect(
      interpretLocally('windsurfing on the Mediterranean', testCatalog),
    ).toEqual({ sea: 'Mar Mediterráneo', activities: ['Windsurf'] })
  })

  it('reads the needs', () => {
    expect(
      interpretLocally(
        'lifeguard, shade and safe for kids, naturist too',
        testCatalog,
      ),
    ).toEqual({
      lifeguard: true,
      naturalShade: true,
      childSafe: true,
      nudist: true,
    })
  })

  it('reads easy access and a lively beach', () => {
    expect(
      interpretLocally('lively beach with easy access', testCatalog),
    ).toEqual({ occupancy: 'high', accessDifficulty: 'easy' })
  })

  it('does not read a negated need as the need', () => {
    expect(interpretLocally('cove with no dogs', testCatalog)).toEqual({
      tags: ['Calas'],
    })
    expect(interpretLocally('cove without dogs', testCatalog)).toEqual({
      tags: ['Calas'],
    })
  })

  it('does not read Spanish words that start like an English stem', () => {
    // "petanca" is a game and "divertida" means fun: neither is a pet or a dive
    expect(interpretLocally('petanca divertida', testCatalog)).toEqual({
      query: 'petanca divertida',
    })
  })
})
