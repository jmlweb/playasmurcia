import { describe, expect, it } from 'vitest'

import type { Beach } from '@/types/beach'

import {
  dropUnknownFilterIds,
  applyFiltersAndSort,
  beachCountLabel,
  countActiveFilters,
  countResultsWith,
  filterBeaches,
  needsListControls,
  photoFirst,
  sortBeaches,
} from './beach-filters'

const makeBeach = (overrides: Partial<Beach> & Pick<Beach, 'name'>): Beach => {
  const { name, ...rest } = overrides
  return {
    code: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    municipality: 0,
    sea: 0,
    coordinates: [37.5, -1.2],
    soilType: 'arena',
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
    orientation: 'sur',
    instagramHashtag: '',
    ...rest,
    recommendationScore: rest.recommendationScore ?? 0,
  }
}

const beaches: Beach[] = [
  makeBeach({
    name: 'Cala Abierta',
    municipality: 0,
    sea: 0,
    services: [0, 1],
    activities: [0],
    tags: [0, 2],
    length: 300,
  }),
  makeBeach({
    name: 'Playa de Bolnuevo',
    municipality: 3,
    sea: 0,
    services: [0],
    activities: [0, 1],
    tags: [1],
    length: 1200,
    occupancyLevel: 'high',
  }),
  makeBeach({
    name: 'Las Salinas',
    municipality: 4,
    sea: 1,
    services: [0, 2],
    activities: [2],
    tags: [2, 3],
    length: 800,
    occupancyLevel: 'low',
  }),
  makeBeach({
    name: 'Playa Honda',
    municipality: 6,
    sea: 1,
    services: [],
    activities: [],
    tags: [],
    length: 500,
    occupancyLevel: 'medium',
  }),
  makeBeach({
    name: 'Calblanque',
    municipality: 0,
    sea: 0,
    services: [1, 3],
    activities: [0, 3],
    length: 2000,
    occupancyLevel: 'low',
  }),
]

describe('filterBeaches', () => {
  it('returns all beaches when no filters', () => {
    expect(filterBeaches(beaches, {})).toHaveLength(5)
  })

  it('filters by text search (case insensitive)', () => {
    const result = filterBeaches(beaches, { q: 'cala' })
    expect(result).toHaveLength(1)
    expect(result[0]!.name).toBe('Cala Abierta')
  })

  it('filters by text search (accent insensitive)', () => {
    const result = filterBeaches(beaches, { q: 'salinas' })
    expect(result).toHaveLength(1)
    expect(result[0]!.name).toBe('Las Salinas')
  })

  it('filters by municipality', () => {
    const result = filterBeaches(beaches, { municipality: [0] })
    expect(result).toHaveLength(2)
    expect(result.map((b) => b.name)).toContain('Cala Abierta')
    expect(result.map((b) => b.name)).toContain('Calblanque')
  })

  it('filters by multiple municipalities', () => {
    const result = filterBeaches(beaches, { municipality: [0, 3] })
    expect(result).toHaveLength(3)
  })

  it('filters by sea', () => {
    const result = filterBeaches(beaches, { sea: [1] })
    expect(result).toHaveLength(2)
    expect(result.map((b) => b.name)).toContain('Las Salinas')
    expect(result.map((b) => b.name)).toContain('Playa Honda')
  })

  it('filters by services (all must match)', () => {
    const result = filterBeaches(beaches, { services: [0, 1] })
    expect(result).toHaveLength(1)
    expect(result[0]!.name).toBe('Cala Abierta')
  })

  it('filters by activities (all must match)', () => {
    const result = filterBeaches(beaches, { activities: [0, 1] })
    expect(result).toHaveLength(1)
    expect(result[0]!.name).toBe('Playa de Bolnuevo')
  })

  it('filters by tags (all must match)', () => {
    const result = filterBeaches(beaches, { tags: [2, 3] })
    expect(result).toHaveLength(1)
    expect(result[0]!.name).toBe('Las Salinas')
  })

  it('returns empty array when no beaches match', () => {
    const result = filterBeaches(beaches, { q: 'playaxyz123' })
    expect(result).toHaveLength(0)
  })

  it('combines multiple filters', () => {
    const result = filterBeaches(beaches, { municipality: [0], sea: [0] })
    expect(result).toHaveLength(2)
  })

  it('excludes beaches without tags when filtering by tag', () => {
    const result = filterBeaches(beaches, { tags: [0] })
    expect(result).toHaveLength(1)
    expect(result[0]!.name).toBe('Cala Abierta')
  })

  it('ignores empty filter arrays', () => {
    const result = filterBeaches(beaches, {
      municipality: [],
      sea: [],
      services: [],
    })
    expect(result).toHaveLength(5)
  })
})

describe('filterBeaches search text', () => {
  it('treats repeated inner spaces as one', () => {
    const single = filterBeaches(beaches, { q: 'cala abierta' })
    expect(single.length).toBeGreaterThan(0)
    expect(filterBeaches(beaches, { q: 'cala   abierta' })).toEqual(single)
  })

  it('keeps ñ and n interchangeable so a keyboard without ñ still finds names', () => {
    const withTilde = [{ ...beaches[0]!, name: 'Peñas Blancas' }]
    expect(filterBeaches(withTilde, { q: 'penas' })).toHaveLength(1)
  })
})

describe('dropUnknownFilterIds', () => {
  const catalog = {
    municipalities: ['Cartagena', 'Lorca'],
    seas: ['Mar Menor'],
    services: [],
    activities: [],
    tags: [],
  }

  it('removes ids outside the catalog and keeps the rest of the params', () => {
    expect(
      dropUnknownFilterIds(
        { municipality: [1, 99], sea: [5], q: 'cala', sort: 'name' },
        catalog,
      ),
    ).toMatchObject({
      municipality: [1],
      sea: undefined,
      q: 'cala',
      sort: 'name',
    })
  })
})

describe('sortBeaches', () => {
  it('sorts by name A-Z by default', () => {
    const result = sortBeaches(beaches, 'name')
    expect(result[0]!.name).toBe('Cala Abierta')
    expect(result[1]!.name).toBe('Calblanque')
  })

  it('sorts by municipality index', () => {
    const result = sortBeaches(beaches, 'municipality')
    expect(result[0]!.municipality).toBeLessThanOrEqual(result[1]!.municipality)
    expect(result[1]!.municipality).toBeLessThanOrEqual(result[2]!.municipality)
  })

  it('sorts by municipality name when names are available', () => {
    const names = ['Cartagena', '', '', 'Águilas', 'Mazarrón', '', 'La Unión']
    const result = sortBeaches(
      beaches,
      'municipality',
      undefined,
      (id) => names[id] ?? '',
    )
    expect([
      ...new Set(result.map((beach) => names[beach.municipality])),
    ]).toEqual(['Águilas', 'Cartagena', 'La Unión', 'Mazarrón'])
  })

  it('sorts by length descending (longest first)', () => {
    const result = sortBeaches(beaches, 'length')
    expect(result[0]!.length).toBe(2000)
    expect(result[1]!.length).toBe(1200)
  })

  it('places beaches without length at end', () => {
    const withNoLength = [...beaches, makeBeach({ name: 'Sin Longitud' })]
    const result = sortBeaches(withNoLength, 'length')
    expect(result[result.length - 1]!.name).toBe('Sin Longitud')
  })

  it('sorts by occupancy (low < medium < high)', () => {
    const result = sortBeaches(beaches, 'occupancy')
    const withOccupancy = result.filter((b) => b.occupancyLevel)
    expect(withOccupancy[0]!.occupancyLevel).toBe('low')
    expect(withOccupancy[withOccupancy.length - 1]!.occupancyLevel).toBe('high')
  })

  it('does not mutate original array', () => {
    const original = [...beaches]
    sortBeaches(beaches, 'name')
    expect(beaches).toEqual(original)
  })
})

describe('applyFiltersAndSort', () => {
  it('filters and sorts in one step', () => {
    const result = applyFiltersAndSort(beaches, { sea: [0], sort: 'length' })
    expect(result.every((b) => b.sea === 0)).toBe(true)
    expect(result[0]!.length).toBeGreaterThanOrEqual(
      result[result.length - 1]!.length ?? 0,
    )
  })
})

describe('need-based filters', () => {
  const pool: Beach[] = [
    makeBeach({
      name: 'Con todo',
      dogFriendly: true,
      lifeguard: true,
      nudist: true,
      childSafe: true,
      naturalShade: true,
      accessDifficulty: 'easy',
      occupancyLevel: 'low',
    }),
    makeBeach({ name: 'Sin datos' }),
    makeBeach({
      name: 'Difícil',
      childSafe: false,
      accessDifficulty: 'hard',
      occupancyLevel: 'high',
    }),
  ]
  const names = (params: Parameters<typeof filterBeaches>[1]) =>
    filterBeaches(pool, params).map((b) => b.name)

  it.each([
    'dogFriendly',
    'lifeguard',
    'nudist',
    'childSafe',
    'naturalShade',
  ] as const)(
    'filters by %s and excludes beaches where it is false or undefined',
    (key) => {
      expect(names({ [key]: true })).toEqual(['Con todo'])
    },
  )

  it('excludes beaches with no accessDifficulty when the filter is active', () => {
    expect(names({ accessDifficulty: ['easy', 'hard'] })).toEqual([
      'Con todo',
      'Difícil',
    ])
    expect(names({ accessDifficulty: ['moderate'] })).toEqual([])
  })

  it('excludes beaches with no occupancyLevel when the filter is active', () => {
    expect(names({ occupancy: ['low'] })).toEqual(['Con todo'])
    expect(names({ occupancy: ['low', 'high'] })).toEqual([
      'Con todo',
      'Difícil',
    ])
  })

  it('combines with existing filters', () => {
    expect(names({ dogFriendly: true, q: 'todo' })).toEqual(['Con todo'])
    expect(names({ dogFriendly: true, q: 'difícil' })).toEqual([])
  })

  it('counts need filters as active', () => {
    expect(
      countActiveFilters({
        dogFriendly: true,
        accessDifficulty: ['easy', 'hard'],
        occupancy: ['low'],
      }),
    ).toBe(4)
  })
})

describe('sortBeaches by proximity', () => {
  const near = makeBeach({ name: 'Cerca', coordinates: [37.6, -0.98] })
  const far = makeBeach({ name: 'Lejos', coordinates: [37.55, -1.7] })
  const middle = makeBeach({ name: 'Medio', coordinates: [37.6, -1.2] })

  it('orders by distance from the origin', () => {
    const result = sortBeaches([far, near, middle], 'cercania', [37.6, -0.97])
    expect(result.map((b) => b.name)).toEqual(['Cerca', 'Medio', 'Lejos'])
  })

  it('falls back to recommended order without an origin', () => {
    const top = makeBeach({ name: 'Top', recommendationScore: 9 })
    const result = sortBeaches([near, top], 'cercania')
    expect(result[0]!.name).toBe('Top')
  })

  it('does not mutate the input', () => {
    const input = [far, near]
    sortBeaches(input, 'cercania', [37.6, -0.97])
    expect(input[0]!.name).toBe('Lejos')
  })
})

describe('blueFlag and flagGreen filters', () => {
  const blue = makeBeach({ name: 'Playa Azul', certifications: ['blue-flag'] })
  const plain = makeBeach({ name: 'Playa Llana' })

  it('keeps only blue-flag beaches', () => {
    expect(filterBeaches([blue, plain], { blueFlag: true })).toEqual([blue])
  })

  it('keeps only beaches with a green flag today', () => {
    const context = { greenFlagCodes: new Set([plain.code]) }
    expect(filterBeaches([blue, plain], { flagGreen: true }, context)).toEqual([
      plain,
    ])
  })

  it('ignores flagGreen while no flag data is available', () => {
    expect(filterBeaches([blue, plain], { flagGreen: true })).toHaveLength(2)
  })

  it('counts both toward the active filters', () => {
    expect(countActiveFilters({ blueFlag: true, flagGreen: true })).toBe(2)
  })

  it('counts results if a patch were applied', () => {
    expect(countResultsWith([blue, plain], {}, { blueFlag: true })).toBe(1)
  })
})

describe('photoFirst', () => {
  const ranked = [
    makeBeach({ name: 'Sin foto mejor', recommendationScore: 0.9 }),
    makeBeach({
      name: 'Con foto',
      recommendationScore: 0.8,
      pictures: ['a.jpg'],
    }),
    makeBeach({
      name: 'Lista vacía',
      recommendationScore: 0.7,
      pictures: [],
    }),
    makeBeach({
      name: 'Con foto peor',
      recommendationScore: 0.1,
      pictures: ['b.jpg'],
    }),
  ]

  it('puts beaches with a photo before beaches without one', () => {
    const sorted = photoFirst(sortBeaches(ranked, 'recomendados'))
    expect(sorted.map((b) => b.name)).toEqual([
      'Con foto',
      'Con foto peor',
      'Sin foto mejor',
      'Lista vacía',
    ])
  })

  it('keeps the incoming order inside each group and does not mutate', () => {
    const input = [ranked[3]!, ranked[0]!, ranked[1]!, ranked[2]!]
    const copy = [...input]
    expect(photoFirst(input).map((b) => b.name)).toEqual([
      'Con foto peor',
      'Con foto',
      'Sin foto mejor',
      'Lista vacía',
    ])
    expect(input).toEqual(copy)
  })
})

describe('beachCountLabel', () => {
  it('agrees the noun with the count in each language', () => {
    expect(beachCountLabel(1)).toBe('1 playa')
    expect(beachCountLabel(12)).toBe('12 playas')
    expect(beachCountLabel(1, 'en')).toBe('1 beach')
    expect(beachCountLabel(12, 'en')).toBe('12 beaches')
  })
})

describe('filterBeaches search text in English', () => {
  const named = [
    makeBeach({ name: 'Cala Cortina' }),
    makeBeach({ name: 'Playa de Bolnuevo' }),
    makeBeach({ name: 'Playa de la Cola' }),
  ]
  const namesFor = (q: string, locale?: 'es' | 'en') =>
    filterBeaches(named, { q }, undefined, locale).map((beach) => beach.name)

  it('still matches the Spanish name as typed', () => {
    expect(namesFor('cala cortina', 'en')).toEqual(['Cala Cortina'])
    expect(namesFor('bolnu', 'en')).toEqual(['Playa de Bolnuevo'])
  })

  it('reads "beach" and "cove" as "playa" and "cala", in any word order', () => {
    expect(namesFor('Cortina cove', 'en')).toEqual(['Cala Cortina'])
    expect(namesFor('Bolnuevo beach', 'en')).toEqual(['Playa de Bolnuevo'])
    expect(namesFor('coves', 'en')).toEqual(['Cala Cortina'])
  })

  it('keeps the Spanish search a plain substring match', () => {
    expect(namesFor('Cortina cove')).toEqual([])
    expect(namesFor('Bolnuevo playa', 'es')).toEqual([])
  })

  it('counts with the same rule', () => {
    expect(
      countResultsWith(named, {}, { q: 'Cortina cove' }, undefined, 'en'),
    ).toBe(1)
    expect(countResultsWith(named, {}, { q: 'Cortina cove' })).toBe(0)
  })
})

describe('needsListControls', () => {
  it('drops the controls for a list of six beaches or fewer', () => {
    expect(needsListControls(6, {})).toBe(false)
    expect(needsListControls(7, {})).toBe(true)
  })

  it('keeps them for a short list whose URL carries a filter or an order', () => {
    expect(needsListControls(2, { accessDifficulty: ['easy'] })).toBe(true)
    expect(needsListControls(2, { sort: 'name' })).toBe(true)
  })
})
