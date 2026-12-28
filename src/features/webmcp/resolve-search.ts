import type { BeachSearchParams } from '@/lib/beach-filters'
import type {
  Activity,
  Beach,
  Municipality,
  Sea,
  Service,
  Tag,
} from '@/types/beach'

import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'
import {
  ACTIVITY_NAMES_EN,
  SEA_NAMES_EN,
  SERVICE_NAMES_EN,
  TAG_NAMES_EN,
} from '@/i18n/messages/catalog'
import { listedActivityIndices } from '@/lib/activities'
import { getDisplayLength } from '@/lib/beach-dimensions'
import {
  AccessDifficultyMessages,
  normalizeText,
  OccupancyMessages,
} from '@/lib/beach-filters'
import { canonicalUrl } from '@/lib/canonical'
import { beachToSlug } from '@/lib/slugs'

import type { SearchFlagKey, SearchToolInput } from './tool-input'

import { SearchFlagKeys } from './tool-input'

/** Lookup tables the explorer already loads; indexes are array positions. */
export type BeachCatalog = {
  municipalities: Municipality[]
  seas: Sea[]
  services: Service[]
  activities: Activity[]
  tags: Tag[]
}

export type ResolvedSearch = {
  params: BeachSearchParams
  // Names the agent sent that match nothing, so it can rephrase
  unresolved: string[]
}

type EnglishNames = Readonly<Record<string, string>>

const NO_ENGLISH_NAMES: EnglishNames = {}

// Catalog maps are keyed by id, or by the Spanish name where rows have no id
// (seas). Own-property lookup: ids come from data, not from a closed set
function englishName(
  item: { name: string; id?: string },
  englishNames: EnglishNames,
): string | undefined {
  const key = item.id ?? item.name
  const name = Object.hasOwn(englishNames, key) ? englishNames[key] : undefined
  return name === undefined ? undefined : normalizeText(name)
}

/**
 * An agent may send the Spanish name, the id or the English name, whatever
 * the page language: it often repeats names read on another page or in
 * another answer. Exact matches win over partial ones, Spanish over English.
 */
function findIndex(
  items: readonly { name: string; id?: string }[],
  needle: string,
  englishNames: EnglishNames,
): number {
  const target = normalizeText(needle)
  const exact = items.findIndex(
    (item) =>
      normalizeText(item.name) === target ||
      (item.id !== undefined && normalizeText(item.id) === target) ||
      englishName(item, englishNames) === target,
  )
  if (exact >= 0) return exact
  const partial = items.findIndex((item) =>
    normalizeText(item.name).includes(target),
  )
  if (partial >= 0) return partial
  return items.findIndex((item) =>
    englishName(item, englishNames)?.includes(target),
  )
}

function resolveList(
  items: readonly { name: string; id?: string }[],
  needles: string[] | undefined,
  unresolved: string[],
  englishNames: EnglishNames = NO_ENGLISH_NAMES,
): number[] | undefined {
  if (!needles) return undefined
  const indexes = needles
    .map((needle) => {
      const index = findIndex(items, needle, englishNames)
      if (index < 0) unresolved.push(needle)
      return index
    })
    .filter((index) => index >= 0)
  return indexes.length > 0 ? [...new Set(indexes)] : undefined
}

/**
 * Maps human-readable agent input onto the explorer's numeric filters.
 * `catalog` is the database catalog, with Spanish names; English names are
 * accepted on top of it.
 */
export function buildSearchParams(
  input: SearchToolInput,
  catalog: BeachCatalog,
): ResolvedSearch {
  const unresolved: string[] = []
  const flags = Object.fromEntries(
    SearchFlagKeys.filter((key) => input[key]).map((key) => [key, true]),
  ) as Partial<Record<SearchFlagKey, true>>

  const params: BeachSearchParams = {
    q: input.query,
    municipality: resolveList(
      catalog.municipalities,
      input.municipality ? [input.municipality] : undefined,
      unresolved,
    ),
    sea: resolveList(
      catalog.seas,
      input.sea ? [input.sea] : undefined,
      unresolved,
      SEA_NAMES_EN,
    ),
    services: resolveList(
      catalog.services,
      input.services,
      unresolved,
      SERVICE_NAMES_EN,
    ),
    activities: resolveList(
      catalog.activities,
      input.activities,
      unresolved,
      ACTIVITY_NAMES_EN,
    ),
    tags: resolveList(catalog.tags, input.tags, unresolved, TAG_NAMES_EN),
    accessDifficulty: input.accessDifficulty
      ? [input.accessDifficulty]
      : undefined,
    occupancy: input.occupancy ? [input.occupancy] : undefined,
    sort: input.sort,
    ...flags,
  }

  const cleaned = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]: [string, unknown]) => value !== undefined,
    ),
  ) as BeachSearchParams

  return { params: cleaned, unresolved }
}

export type BeachSummary = {
  name: string
  slug: string
  url: string
  municipality: string
  sea: string
  coordinates: [number, number]
  lengthMeters?: number
  occupancy?: string
  accessDifficulty?: string
  dogFriendly: boolean
  lifeguard: boolean
  childSafe: boolean
  naturalShade: boolean
  nudist: boolean
  certifications: string[]
  services: string[]
  activities: string[]
  tags: string[]
}

const names = (items: readonly { name: string }[], indexes: number[]) =>
  indexes.flatMap((index) => items[index]?.name || [])

/**
 * Compact, agent-friendly view of a beach with ids resolved to names. Names
 * come out as the catalog has them, so pass a catalog in the same locale.
 */
export function summarizeBeach(
  beach: Beach,
  catalog: BeachCatalog,
  locale: Locale = DEFAULT_LOCALE,
): BeachSummary {
  const slug = beachToSlug(beach)
  return {
    name: beach.name,
    slug,
    url: canonicalUrl(`/playas/${slug}`, locale),
    municipality: catalog.municipalities[beach.municipality]?.name ?? '',
    sea: catalog.seas[beach.sea]?.name ?? '',
    coordinates: beach.coordinates,
    lengthMeters: getDisplayLength(beach.code, beach.length),
    occupancy: beach.occupancyLevel
      ? OccupancyMessages[locale][beach.occupancyLevel]
      : undefined,
    accessDifficulty: beach.accessDifficulty
      ? AccessDifficultyMessages[locale][beach.accessDifficulty]
      : undefined,
    dogFriendly: beach.dogFriendly,
    lifeguard: beach.lifeguard,
    childSafe: beach.childSafe === true,
    naturalShade: beach.naturalShade === true,
    nudist: beach.nudist,
    certifications: beach.certifications ?? [],
    services: names(catalog.services, beach.services),
    activities: names(
      catalog.activities,
      listedActivityIndices(beach.activities, catalog.activities),
    ),
    tags: names(catalog.tags, beach.tags ?? []),
  }
}
