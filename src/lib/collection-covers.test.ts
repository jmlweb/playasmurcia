import { describe, expect, it } from 'vitest'

import type { Beach } from '@/types/beach'

import {
  assignCollectionCovers,
  pickCollectionHeroPicture,
  pickCoverPicture,
} from './collection-covers'

function makeBeach(overrides: Partial<Beach> & { code: string }): Beach {
  return {
    name: 'Test Beach',
    municipality: 0,
    sea: 0,
    coordinates: [0, 0],
    soilType: 'sand',
    nudist: false,
    promenade: false,
    anchorageZone: false,
    dogFriendly: false,
    lifeguard: false,
    services: [],
    activities: [],
    description: '',
    access: '',
    nearby: [],
    orientation: '',
    instagramHashtag: '',
    recommendationScore: 50,
    pictures: [`${overrides.code}.jpg`],
    ...overrides,
  }
}

describe('pickCoverPicture', () => {
  it('prefers the highest pictureQualityScore, then recommendation score', () => {
    const beaches = [
      makeBeach({ code: 'a', pictureQualityScore: 1, recommendationScore: 90 }),
      makeBeach({ code: 'b', pictureQualityScore: 3, recommendationScore: 10 }),
      makeBeach({ code: 'c', pictureQualityScore: 3, recommendationScore: 40 }),
    ]

    expect(pickCoverPicture(beaches, new Set())).toBe('c.jpg')
  })

  it('skips used beaches and records the chosen one', () => {
    const beaches = [
      makeBeach({ code: 'a', pictureQualityScore: 3 }),
      makeBeach({ code: 'b', pictureQualityScore: 2 }),
    ]
    const used = new Set(['a'])

    expect(pickCoverPicture(beaches, used)).toBe('b.jpg')
    expect(used).toStrictEqual(new Set(['a', 'b']))
  })

  it('ignores beaches without pictures', () => {
    const beaches = [makeBeach({ code: 'a', pictures: [] })]

    expect(pickCoverPicture(beaches, new Set())).toBeUndefined()
  })
})

describe('assignCollectionCovers', () => {
  it('gives the sea collection the best photo and the next one to a theme', () => {
    const beaches = [
      makeBeach({ code: 'a', dogFriendly: true, pictureQualityScore: 3 }),
      makeBeach({ code: 'b', dogFriendly: true, pictureQualityScore: 2 }),
    ]

    const covers = assignCollectionCovers(beaches)

    expect(covers.get('mar-mediterraneo')?.code).toBe('a')
    expect(covers.get('playas-para-perros')?.code).toBe('b')
  })
})

describe('pickCollectionHeroPicture', () => {
  it('uses the cover of the collection when it has the top score', () => {
    const beaches = [
      makeBeach({ code: 'a', sea: 1, pictureQualityScore: 3 }),
      makeBeach({ code: 'b', dogFriendly: true, pictureQualityScore: 3 }),
    ]

    expect(pickCollectionHeroPicture(beaches, 'playas-para-perros')).toBe(
      'b.jpg',
    )
  })

  it('falls back to a top-scored member that covers another collection', () => {
    const beaches = [
      makeBeach({ code: 'a', dogFriendly: true, pictureQualityScore: 3 }),
      makeBeach({ code: 'b', dogFriendly: true, pictureQualityScore: 2 }),
    ]

    expect(pickCollectionHeroPicture(beaches, 'playas-para-perros')).toBe(
      'a.jpg',
    )
  })

  it('returns undefined when no member has a top-scored photo', () => {
    const beaches = [
      makeBeach({ code: 'a', dogFriendly: true, pictureQualityScore: 2 }),
    ]

    expect(
      pickCollectionHeroPicture(beaches, 'playas-para-perros'),
    ).toBeUndefined()
    expect(pickCollectionHeroPicture(beaches, 'no-existe')).toBeUndefined()
  })
})

describe('pinned covers', () => {
  // playas-para-perros pins beach 524
  it('uses the pinned beach over a better-scored member', () => {
    const beaches = [
      makeBeach({ code: 'a', dogFriendly: true, pictureQualityScore: 3 }),
      makeBeach({ code: '524', dogFriendly: true, pictureQualityScore: 1 }),
    ]

    const covers = assignCollectionCovers(beaches)

    expect(covers.get('playas-para-perros')?.code).toBe('524')
    // The sea collection comes first but cannot take a pinned beach
    expect(covers.get('mar-mediterraneo')?.code).toBe('a')
    expect(pickCollectionHeroPicture(beaches, 'playas-para-perros')).toBe(
      '524.jpg',
    )
  })

  it('ignores a pin whose beach has no photo', () => {
    const beaches = [
      makeBeach({ code: '524', dogFriendly: true, pictures: [] }),
      // Takes the sea cover, so `a` is left for the dog collection
      makeBeach({ code: 'z', pictureQualityScore: 3 }),
      makeBeach({ code: 'a', dogFriendly: true, pictureQualityScore: 2 }),
    ]

    expect(
      assignCollectionCovers(beaches).get('playas-para-perros')?.code,
    ).toBe('a')
  })
})

describe('unfit covers', () => {
  // 562 scores 3 but its first photo is a row of apartment blocks
  it('never picks a beach marked as unfit', () => {
    const beaches = [
      makeBeach({
        code: '562',
        pictureQualityScore: 3,
        recommendationScore: 99,
      }),
      makeBeach({ code: 'a', pictureQualityScore: 2 }),
    ]

    expect(pickCoverPicture(beaches, new Set())).toBe('a.jpg')
  })
})
