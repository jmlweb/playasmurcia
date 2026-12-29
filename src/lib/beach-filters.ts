import type { LatLng } from '@/lib/geo'
import type { Beach } from '@/types/beach'

import { DEFAULT_LOCALE, Locale, type Messages } from '@/i18n/locale'
import { commonMessages } from '@/i18n/messages/common'
import { haversineKm } from '@/lib/geo'

export const NeedFilterKeys = [
  'dogFriendly',
  'lifeguard',
  'childSafe',
  'naturalShade',
  'nudist',
] as const
export type NeedFilterKey = (typeof NeedFilterKeys)[number]

export const NeedFilterLabels: Record<NeedFilterKey, string> = {
  dogFriendly: 'Admite perros',
  lifeguard: 'Con socorrista',
  childSafe: 'Apta para niños',
  naturalShade: 'Sombra natural',
  nudist: 'Nudista',
}

export const TodayFilterLabels = {
  flagGreen: 'Bandera verde hoy',
  lifeguard: 'Con socorrista',
  blueFlag: 'Bandera Azul',
} as const

export const AccessDifficultyLabels = {
  easy: 'Acceso fácil',
  moderate: 'Acceso moderado',
  hard: 'Acceso difícil',
} as const
export type AccessDifficulty = keyof typeof AccessDifficultyLabels

export const OccupancyLabels = {
  low: 'Tranquila en verano',
  medium: 'Concurrida en verano',
  high: 'Muy concurrida en verano',
} as const
export type OccupancyLevel = keyof typeof OccupancyLabels

/**
 * The label sets above per locale. New code reads these; the Spanish-only
 * constants remain for the keys and types derived from them.
 */
export const NeedFilterMessages: Messages<Record<NeedFilterKey, string>> = {
  es: NeedFilterLabels,
  en: {
    dogFriendly: 'Dogs allowed',
    lifeguard: 'With lifeguard',
    childSafe: 'Suitable for children',
    naturalShade: 'Natural shade',
    nudist: 'Nudist',
  },
}

export const TodayFilterMessages: Messages<
  Record<keyof typeof TodayFilterLabels, string>
> = {
  es: TodayFilterLabels,
  en: {
    flagGreen: 'Green flag today',
    lifeguard: 'With lifeguard',
    blueFlag: 'Blue Flag',
  },
}

export const AccessDifficultyMessages: Messages<
  Record<AccessDifficulty, string>
> = {
  es: AccessDifficultyLabels,
  en: {
    easy: 'Easy access',
    moderate: 'Moderate access',
    hard: 'Difficult access',
  },
}

export const OccupancyMessages: Messages<Record<OccupancyLevel, string>> = {
  es: OccupancyLabels,
  en: {
    low: 'Quiet in summer',
    medium: 'Busy in summer',
    high: 'Very busy in summer',
  },
}

export type BeachSearchParams = {
  q?: string
  municipality?: number[]
  sea?: number[]
  services?: number[]
  activities?: number[]
  tags?: number[]
  dogFriendly?: true
  lifeguard?: true
  childSafe?: true
  naturalShade?: true
  nudist?: true
  blueFlag?: true
  flagGreen?: true
  accessDifficulty?: AccessDifficulty[]
  occupancy?: OccupancyLevel[]
  sort?:
    | 'recomendados'
    | 'name'
    | 'municipality'
    | 'length'
    | 'occupancy'
    | 'cercania'
}

/** A list this short is read faster than it is filtered */
const MAX_UNFILTERED_BEACHES = 6

/** A shared URL can carry filters or an order: then the controls stay, to undo them. */
export const needsListControls = (
  beachCount: number,
  filters: BeachSearchParams,
): boolean =>
  beachCount > MAX_UNFILTERED_BEACHES ||
  countActiveFilters(filters) > 0 ||
  filters.sort !== undefined

export function countActiveFilters(filters: BeachSearchParams): number {
  return (
    (filters.municipality?.length ?? 0) +
    (filters.sea?.length ?? 0) +
    (filters.services?.length ?? 0) +
    (filters.activities?.length ?? 0) +
    (filters.tags?.length ?? 0) +
    NeedFilterKeys.filter((key) => filters[key]).length +
    (filters.blueFlag ? 1 : 0) +
    (filters.flagGreen ? 1 : 0) +
    (filters.accessDifficulty?.length ?? 0) +
    (filters.occupancy?.length ?? 0)
  )
}

type MunicipalityName = (municipalityId: number) => string

const OccupancyOrder = { low: 0, medium: 1, high: 2 } as const

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

/** Live data some filters need; without it those filters are ignored. */
export type FilterContext = {
  greenFlagCodes?: ReadonlySet<string>
}

export function beachCountLabel(
  count: number,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return commonMessages[locale].beachCount(count)
}

/** Results if `patch` were applied on top of the current filters. */
export function countResultsWith(
  beaches: Beach[],
  filters: BeachSearchParams,
  patch: Partial<BeachSearchParams>,
  context?: FilterContext,
  locale: Locale = DEFAULT_LOCALE,
): number {
  return filterBeaches(beaches, { ...filters, ...patch }, context, locale)
    .length
}

// Beach names are Spanish in every language, so an English visitor who types
// "Cortina cove" or "Bolnuevo beach" would match nothing by substring alone
const ENGLISH_NAME_WORDS: Readonly<Record<string, string>> = {
  beach: 'playa',
  beaches: 'playa',
  cove: 'cala',
  coves: 'cala',
}

/**
 * Whether the text search matches a beach name. Both arguments are already
 * normalized. A name contains the query in every language. In English the
 * query also matches word by word, in any order, with "beach" and "cove" read
 * as "playa" and "cala". Descriptions and catalog names are never searched:
 * the filters cover those.
 */
function matchesName(name: string, query: string, locale: Locale): boolean {
  if (name.includes(query)) return true
  if (locale !== Locale.EN) return false
  return query
    .split(' ')
    .every((word) =>
      name.includes(
        (Object.hasOwn(ENGLISH_NAME_WORDS, word)
          ? ENGLISH_NAME_WORDS[word]
          : undefined) ?? word,
      ),
    )
}

type FilterCatalog = {
  municipalities: readonly unknown[]
  seas: readonly unknown[]
  services: readonly unknown[]
  activities: readonly unknown[]
  tags: readonly unknown[]
}

function keepKnownIds(
  ids: number[] | undefined,
  catalog: readonly unknown[],
): number[] | undefined {
  const known = ids?.filter((id) => catalog[id] !== undefined)
  return known?.length ? known : undefined
}

/** Stale or hand-edited URLs must not empty the list with a filter no chip can show */
export function dropUnknownFilterIds<TParams extends BeachSearchParams>(
  params: TParams,
  catalog: FilterCatalog,
): TParams {
  return {
    ...params,
    municipality: keepKnownIds(params.municipality, catalog.municipalities),
    sea: keepKnownIds(params.sea, catalog.seas),
    services: keepKnownIds(params.services, catalog.services),
    activities: keepKnownIds(params.activities, catalog.activities),
    tags: keepKnownIds(params.tags, catalog.tags),
  }
}

export function filterBeaches(
  beaches: Beach[],
  params: BeachSearchParams,
  context?: FilterContext,
  locale: Locale = DEFAULT_LOCALE,
): Beach[] {
  let result = beaches

  if (params.q?.trim()) {
    const query = normalizeText(params.q.trim()).replace(/\s+/g, ' ')
    result = result.filter((beach) =>
      matchesName(normalizeText(beach.name), query, locale),
    )
  }

  if (params.municipality && params.municipality.length > 0) {
    const set = new Set(params.municipality)
    result = result.filter((beach) => set.has(beach.municipality))
  }

  if (params.sea && params.sea.length > 0) {
    const set = new Set(params.sea)
    result = result.filter((beach) => set.has(beach.sea))
  }

  if (params.services && params.services.length > 0) {
    const required = params.services
    result = result.filter((beach) =>
      required.every((s) => beach.services.includes(s)),
    )
  }

  if (params.activities && params.activities.length > 0) {
    const required = params.activities
    result = result.filter((beach) =>
      required.every((a) => beach.activities.includes(a)),
    )
  }

  if (params.tags && params.tags.length > 0) {
    const required = params.tags
    result = result.filter(
      ({ tags }) => tags && required.every((t) => tags.includes(t)),
    )
  }

  for (const key of NeedFilterKeys) {
    if (params[key]) {
      result = result.filter((beach) => beach[key] === true)
    }
  }

  if (params.blueFlag) {
    result = result.filter((beach) =>
      beach.certifications?.includes('blue-flag'),
    )
  }

  if (params.flagGreen && context?.greenFlagCodes) {
    const green = context.greenFlagCodes
    result = result.filter((beach) => green.has(beach.code))
  }

  if (params.accessDifficulty && params.accessDifficulty.length > 0) {
    const set = new Set<string>(params.accessDifficulty)
    result = result.filter(
      (beach) => beach.accessDifficulty && set.has(beach.accessDifficulty),
    )
  }

  if (params.occupancy && params.occupancy.length > 0) {
    const set = new Set<string>(params.occupancy)
    result = result.filter(
      (beach) => beach.occupancyLevel && set.has(beach.occupancyLevel),
    )
  }

  return result
}

/**
 * Moves beaches with a photo ahead of those without one and keeps the order
 * inside each group. Used on top of "Recomendados" where the page is a grid of
 * photo cards, so it does not open on placeholders.
 */
export function photoFirst(beaches: Beach[]): Beach[] {
  const hasPhoto = (beach: Beach) => Boolean(beach.pictures?.length)
  return [...beaches.filter(hasPhoto), ...beaches.filter((b) => !hasPhoto(b))]
}

export function sortBeaches(
  beaches: Beach[],
  sort: BeachSearchParams['sort'],
  origin?: LatLng,
  municipalityName?: MunicipalityName,
): Beach[] {
  const copy = [...beaches]

  switch (sort) {
    case 'cercania': {
      // Without a known position there is nothing to rank by
      if (!origin) {
        return copy.sort(
          (a, b) => b.recommendationScore - a.recommendationScore,
        )
      }
      const distances = new Map(
        copy.map((beach) => [
          beach.code,
          haversineKm(origin, beach.coordinates),
        ]),
      )
      return copy.sort(
        (a, b) => (distances.get(a.code) ?? 0) - (distances.get(b.code) ?? 0),
      )
    }
    case 'recomendados':
      return copy.sort((a, b) => b.recommendationScore - a.recommendationScore)
    case 'name':
      return copy.sort((a, b) =>
        normalizeText(a.name).localeCompare(normalizeText(b.name)),
      )
    case 'municipality':
      return copy.sort((a, b) =>
        municipalityName
          ? normalizeText(municipalityName(a.municipality)).localeCompare(
              normalizeText(municipalityName(b.municipality)),
            )
          : a.municipality - b.municipality,
      )
    case 'length':
      return copy.sort((a, b) => {
        if (a.length == null && b.length == null) return 0
        if (a.length == null) return 1
        if (b.length == null) return -1
        return b.length - a.length
      })
    case 'occupancy':
      return copy.sort((a, b) => {
        const aOrder = a.occupancyLevel ? OccupancyOrder[a.occupancyLevel] : -1
        const bOrder = b.occupancyLevel ? OccupancyOrder[b.occupancyLevel] : -1
        return aOrder - bOrder
      })
    case undefined:
    default:
      return copy.sort((a, b) => b.recommendationScore - a.recommendationScore)
  }
}

export function applyFiltersAndSort(
  beaches: Beach[],
  params: BeachSearchParams,
  origin?: LatLng,
  municipalityName?: MunicipalityName,
  context?: FilterContext,
  locale: Locale = DEFAULT_LOCALE,
): Beach[] {
  return sortBeaches(
    filterBeaches(beaches, params, context, locale),
    params.sort,
    origin,
    municipalityName,
  )
}
