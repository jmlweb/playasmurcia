import { describe, expect, it } from 'vitest'

import type { Beach } from '@/types/beach'

import beaches from '../../data/beaches.json'
import lifeguardSeasons from '../../data/lifeguard-seasons.json'
import {
  buildBaseProfile,
  buildBaseProfiles,
  formatStationDistance,
  getStayBases,
  goodForLabels,
  groupBasesByGoodFor,
  splitSummary,
  stayBases,
} from './stay-bases'
import { zones } from './zones'

const beach = (overrides: Partial<Beach>): Beach => ({
  code: '1',
  name: 'Playa',
  municipality: 0,
  sea: 0,
  coordinates: [37.6, -0.9],
  soilType: '',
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
  orientation: 'south',
  instagramHashtag: '',
  tags: [],
  recommendationScore: 0,
  ...overrides,
})

describe('stay bases data', () => {
  const zoneIds = new Set(zones.map((zone) => zone.id))
  const used = stayBases.flatMap((base) => base.zones)

  it('uses only zone ids that exist', () => {
    expect(used.filter((zone) => !zoneIds.has(zone))).toEqual([])
  })

  it('puts every zone in exactly one base', () => {
    expect([...used].sort()).toEqual([...zoneIds].sort())
  })

  it('gives every base a unique id, a summary and a need it serves', () => {
    expect(new Set(stayBases.map((base) => base.id)).size).toBe(
      stayBases.length,
    )
    stayBases.forEach((base) => {
      expect(base.summary.length, base.id).toBeGreaterThan(40)
      expect(base.goodFor.length, base.id).toBeGreaterThan(0)
    })
  })

  it('finds beaches in the catalogue for every base', () => {
    stayBases.forEach((base) => {
      const zonesOfBase = new Set(base.zones)
      expect(
        beaches.filter((b) => zonesOfBase.has(b.zone ?? '')).length,
        base.id,
      ).toBeGreaterThan(0)
    })
  })
})

describe('buildBaseProfile', () => {
  const base = {
    id: 'test',
    name: 'Test',
    zones: ['los-nietos', 'la-manga'],
    summary: '',
    goodFor: [],
  }

  const profile = buildBaseProfile(base, [
    // 530 and 684 share a station; 684 is the closer one
    beach({ code: '530', zone: 'los-nietos', sea: 1, municipality: 0 }),
    beach({ code: '684', zone: 'los-nietos', sea: 1, municipality: 0 }),
    beach({
      code: 'a',
      zone: 'la-manga',
      municipality: 4,
      dogFriendly: true,
      certifications: ['blue-flag'],
      recommendationScore: 9,
    }),
    beach({
      code: 'b',
      zone: 'la-manga',
      municipality: 4,
      occupancyLevel: 'low',
      recommendationScore: 5,
    }),
    beach({ code: 'c', zone: 'aguilas', municipality: 2 }),
    beach({ code: 'd' }),
  ])

  it('counts only the beaches of its zones, by sea', () => {
    expect(profile.beachCount).toBe(4)
    expect(profile.mediterraneanCount).toBe(2)
    expect(profile.marMenorCount).toBe(2)
  })

  it('counts with the collection rules and drops the empty ones', () => {
    expect(profile.counts).toEqual([
      { label: 'Tranquilas', count: 1 },
      { label: 'Bandera Azul', count: 1 },
      { label: 'Para perros', count: 1 },
    ])
  })

  it('reads lifeguards and the nearest station from the bundled files', () => {
    expect(profile.lifeguardedCount).toBe(
      ['530', '684'].filter((code) => code in lifeguardSeasons.values).length,
    )
    expect(profile.train).toEqual({
      station: 'Los Nietos Pescadería',
      distanceMeters: 285,
    })
  })

  it('orders municipalities by beaches and top beaches by score', () => {
    expect(profile.municipalities).toEqual([0, 4])
    expect(profile.topBeaches.map((b) => b.code)).toEqual(['a', 'b', '530'])
  })
})

describe('buildBaseProfiles', () => {
  it('returns one profile per base, in coast order', () => {
    expect(buildBaseProfiles([]).map((profile) => profile.base.id)).toEqual(
      stayBases.map((base) => base.id),
    )
  })
})

describe('groupBasesByGoodFor', () => {
  it('lists every need that some base serves, with its bases', () => {
    const groups = groupBasesByGoodFor(stayBases)
    expect(groups.map((group) => group.label)).toEqual(
      Object.values(goodForLabels),
    )
    groups.forEach((group) => {
      expect(group.bases.length, group.goodFor).toBeGreaterThan(0)
    })
  })

  it('drops a need nobody serves', () => {
    expect(groupBasesByGoodFor([])).toEqual([])
  })
})

describe('splitSummary', () => {
  it('separates the first sentence from the rest', () => {
    expect(splitSummary('Entre dos mares. Muchas playas. Y calas.')).toEqual({
      lead: 'Entre dos mares.',
      rest: 'Muchas playas. Y calas.',
    })
  })

  it('keeps a one-sentence summary whole', () => {
    expect(splitSummary('Entre dos mares.')).toEqual({
      lead: 'Entre dos mares.',
      rest: '',
    })
  })

  it('never loses text from a curated summary', () => {
    for (const { summary } of stayBases) {
      const { lead, rest } = splitSummary(summary)
      expect([lead, rest].filter(Boolean).join(' ')).toBe(summary)
    }
  })
})

describe('coverBeach', () => {
  it('prefers the best photo, then the best rated beach', () => {
    const [base] = stayBases
    const [zone] = base!.zones
    const profile = buildBaseProfile(base!, [
      beach({ code: '1', zone, recommendationScore: 9 }),
      beach({
        code: '2',
        zone,
        pictures: ['a.jpg'],
        pictureQualityScore: 2,
        recommendationScore: 8,
      }),
      beach({
        code: '3',
        zone,
        pictures: ['b.jpg'],
        pictureQualityScore: 3,
        recommendationScore: 1,
      }),
    ])
    expect(profile.coverBeach?.code).toBe('3')
  })

  it('prefers the beach pinned by hand over a better photo', () => {
    const base = { ...stayBases[0]!, coverBeachCode: '2' }
    const [zone] = base.zones
    const profile = buildBaseProfile(base, [
      beach({
        code: '2',
        zone,
        pictures: ['a.jpg'],
        pictureQualityScore: 1,
      }),
      beach({
        code: '3',
        zone,
        pictures: ['b.jpg'],
        pictureQualityScore: 3,
      }),
    ])
    expect(profile.coverBeach?.code).toBe('2')
  })

  it('is undefined when no beach of the base has a photo', () => {
    const [base] = stayBases
    expect(buildBaseProfile(base!, []).coverBeach).toBeUndefined()
  })
})

describe('English stay bases', () => {
  it('translate the name and summary and keep everything else', () => {
    const english = getStayBases('en')
    expect(english.map(({ id }) => id)).toEqual(stayBases.map(({ id }) => id))
    english.forEach((base, index) => {
      const { name: _name, summary: _summary, ...rest } = base
      const { name, summary, ...spanishRest } = stayBases[index]!
      expect(rest, base.id).toEqual(spanishRest)
      expect(base.summary, base.id).not.toBe(summary)
      // Each summary keeps its sentences, so the card splits it the same way
      expect(base.summary.split('. ').length, base.id).toBe(
        summary.split('. ').length,
      )
      expect(name.length, base.id).toBeGreaterThan(0)
    })
    expect(english.find(({ id }) => id === 'mar-menor-sur')?.name).toBe(
      'South shore of the Mar Menor',
    )
  })

  it('returns the Spanish bases by default', () => {
    expect(getStayBases()).toBe(stayBases)
  })

  it('label the counts and the needs in English', () => {
    const base = {
      id: 'test',
      name: 'Test',
      zones: ['la-manga'],
      summary: '',
      goodFor: [],
    }
    const profile = buildBaseProfile(
      base,
      [
        beach({
          code: 'a',
          zone: 'la-manga',
          dogFriendly: true,
          certifications: ['blue-flag'],
        }),
      ],
      'en',
    )
    expect(profile.counts.map(({ label }) => label)).toEqual(
      expect.arrayContaining(['Blue Flag', 'For dogs']),
    )
    expect(
      groupBasesByGoodFor(stayBases, 'en').map(({ label }) => label),
    ).toEqual([
      'With small children',
      'Coves and snorkelling',
      'Without a car',
      'Peace and quiet',
      'Lively beach',
    ])
    expect(buildBaseProfiles([], 'en')[0]!.base.summary).toBe(
      getStayBases('en')[0]!.summary,
    )
  })
})

describe('formatStationDistance', () => {
  it('rounds the same way in both languages', () => {
    expect(formatStationDistance(285)).toBe('unos 300 m')
    expect(formatStationDistance(1640)).toBe('unos 1,6 km')
    expect(formatStationDistance(285, 'en')).toBe('about 300 m')
    expect(formatStationDistance(1640, 'en')).toBe('about 1.6 km')
  })
})
