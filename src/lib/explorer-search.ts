import type { BeachSearchParams } from '@/lib/beach-filters'

import {
  AccessDifficultyLabels,
  NeedFilterKeys,
  OccupancyLabels,
} from '@/lib/beach-filters'

type ListingSearchParams = Pick<BeachSearchParams, 'sort'> & { page?: number }
type ExplorerSearchParams = BeachSearchParams & {
  page?: number
  view?: 'map'
  /** The free-text question the filters were read from (src/features/ask/) */
  ask?: string
}

/** Catalog ids are plain decimal digits; `Number('')` is 0, so a digit check also drops blanks */
function parseId(value: unknown): number | undefined {
  if (typeof value === 'string' && !/^\d+$/.test(value)) return undefined
  if (typeof value !== 'number' && typeof value !== 'string') return undefined
  const id = Number(value)
  return Number.isSafeInteger(id) && id >= 0 ? id + 0 : undefined
}

function parseNumberArray(value: unknown): number[] | undefined {
  const items = Array.isArray(value) ? value : [value]
  const ids = items.map(parseId).filter((id): id is number => id !== undefined)
  return ids.length > 0 ? [...new Set(ids)] : undefined
}

function parseFlag(value: unknown): true | undefined {
  return value === true || value === 'true' ? true : undefined
}

function parseEnumArray<TValue extends string>(
  value: unknown,
  allowed: Record<TValue, string>,
): TValue[] | undefined {
  const items = Array.isArray(value) ? value : [value]
  const valid = items.filter(
    (item): item is TValue =>
      typeof item === 'string' && Object.hasOwn(allowed, item),
  )
  return valid.length > 0 ? [...new Set(valid)] : undefined
}

const BooleanFilterKeys = [...NeedFilterKeys, 'blueFlag', 'flagGreen'] as const
function parseSort(value: unknown): BeachSearchParams['sort'] {
  return value === 'recomendados' ||
    value === 'name' ||
    value === 'municipality' ||
    value === 'length' ||
    value === 'occupancy' ||
    value === 'cercania'
    ? value
    : undefined
}

/** Floor before the range check: `0.5` must not survive as page 0 */
function parsePage(value: unknown): number | undefined {
  if (typeof value !== 'number') return undefined
  const page = Math.floor(value)
  return Number.isSafeInteger(page) && page >= 1 ? page : undefined
}

/** Shown back to the visitor as text only, so it is just trimmed and bounded */
function parseAsk(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  return value.trim().slice(0, 200) || undefined
}

function parseNeedFilters(search: Record<string, unknown>) {
  return Object.fromEntries(
    NeedFilterKeys.map((key) => [key, parseFlag(search[key])]),
  )
}

/** Sort and page of a listing that has no position to rank "Cerca de mí" by */
export function validateListingSearch(
  search: Record<string, unknown>,
): ListingSearchParams {
  const sort = parseSort(search.sort)
  return {
    sort: sort === 'cercania' ? undefined : sort,
    page: parsePage(search.page),
  }
}

export function validateMunicipalitySearch(
  search: Record<string, unknown>,
): BeachSearchParams & ListingSearchParams {
  return {
    ...validateListingSearch(search),
    ...parseNeedFilters(search),
    accessDifficulty: parseEnumArray(
      search.accessDifficulty,
      AccessDifficultyLabels,
    ),
    occupancy: parseEnumArray(search.occupancy, OccupancyLabels),
  }
}

function nonEmpty<TValue>(values: TValue[] | undefined) {
  return values?.length ? values : undefined
}

/**
 * Next URL state for a filter change. `next` is the whole filter selection: a
 * filter it omits is off, so a reset only has to leave keys out.
 */
export function mergeExplorerSearch(
  prev: ExplorerSearchParams,
  next: BeachSearchParams,
  page?: number,
): ExplorerSearchParams {
  const merged = {
    ...prev,
    ...next,
    ...Object.fromEntries(
      BooleanFilterKeys.map((key) => [key, next[key] || undefined]),
    ),
    municipality: nonEmpty(next.municipality),
    sea: nonEmpty(next.sea),
    services: nonEmpty(next.services),
    activities: nonEmpty(next.activities),
    tags: nonEmpty(next.tags),
    accessDifficulty: nonEmpty(next.accessDifficulty),
    occupancy: nonEmpty(next.occupancy),
    q: next.q || undefined,
    page: page && page > 1 ? page : undefined,
  }
  // The question stays through sorting and paging, and goes once a filter
  // changes: it no longer describes the selection
  return {
    ...merged,
    ask:
      filterSignature(merged) === filterSignature(prev) ? prev.ask : undefined,
  }
}

/** The filters alone, comparable as text: sort, page, view and ask are not filters */
function filterSignature(search: ExplorerSearchParams): string {
  const {
    sort: _sort,
    page: _page,
    view: _view,
    ask: _ask,
    ...filters
  } = search
  return JSON.stringify(
    Object.entries(filters)
      .filter(([, value]: [string, unknown]) => value !== undefined)
      .sort(([a], [b]) => a.localeCompare(b)),
  )
}

/**
 * A shared `flagGreen` URL is hidden from the applied filters until the live
 * flags settle, so a filter change made in that window would otherwise write
 * the URL without it. Carry the previous value until flags are settled.
 */
export function keepUnsettledFlagGreen(
  prev: ExplorerSearchParams,
  next: BeachSearchParams,
  flagsSettled: boolean,
): BeachSearchParams {
  if (flagsSettled || next.flagGreen || !prev.flagGreen) return next
  return { ...next, flagGreen: prev.flagGreen }
}

export function validateSearch(
  search: Record<string, unknown>,
): ExplorerSearchParams {
  return {
    q: typeof search.q === 'string' ? search.q : undefined,
    municipality: parseNumberArray(search.municipality),
    sea: parseNumberArray(search.sea),
    services: parseNumberArray(search.services),
    activities: parseNumberArray(search.activities),
    tags: parseNumberArray(search.tags),
    ...parseNeedFilters(search),
    blueFlag: parseFlag(search.blueFlag),
    flagGreen: parseFlag(search.flagGreen),
    accessDifficulty: parseEnumArray(
      search.accessDifficulty,
      AccessDifficultyLabels,
    ),
    occupancy: parseEnumArray(search.occupancy, OccupancyLabels),
    sort: parseSort(search.sort),
    page: parsePage(search.page),
    view: search.view === 'map' ? 'map' : undefined,
    ask: parseAsk(search.ask),
  }
}

/**
 * Search of a pagination link. Re-validating drops unknown parameters (fbclid,
 * utm_*) that the route's search object carries over from the root route, so
 * the HTML cached for the bare URL hydrates cleanly when served for a URL with
 * such parameters.
 */
export function explorerPageSearch(
  search: ExplorerSearchParams,
  page: number,
): ExplorerSearchParams {
  return { ...validateSearch(search), page: page > 1 ? page : undefined }
}
