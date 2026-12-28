import { eq, inArray } from 'drizzle-orm'

import type {
  Activity,
  Beach,
  Municipality,
  Sea,
  Service,
  Tag,
} from '@/types/beach'

import { db } from '@/db/client'
import * as schema from '@/db/schema'
import { selectFeaturedBeaches } from '@/lib/home-curation'
import { buildSlugIndex, municipalityToSlug } from '@/lib/slugs'

import { mapBeachFromDB } from './beach-mapper'

// Re-export slug functions for backwards compatibility
export { beachToSlug, municipalityToSlug } from '@/lib/slugs'

/**
 * Retrieves all beaches from the database
 */
export async function getAllBeaches(): Promise<Beach[]> {
  const dbBeaches = await db.query.beaches.findMany({
    with: {
      services: true,
      activities: true,
      tags: true,
    },
  })

  return dbBeaches.map(mapBeachFromDB)
}

export type BeachWeatherTarget = {
  code: string
  coordinates: [number, number]
  aemetId?: string
  sea: number
  shoreBearing?: number
}

/**
 * Where to request weather for each known code; unknown codes are dropped.
 * Selects only these columns because it runs on every listing and detail view.
 */
export async function getBeachWeatherTargets(
  codes: string[],
): Promise<BeachWeatherTarget[]> {
  const rows = await db
    .select({
      code: schema.beaches.code,
      latitude: schema.beaches.latitude,
      longitude: schema.beaches.longitude,
      aemetId: schema.beaches.aemetId,
      seaId: schema.beaches.seaId,
      shoreBearing: schema.beaches.shoreBearing,
    })
    .from(schema.beaches)
    .where(inArray(schema.beaches.code, codes))

  return rows.map(
    ({ code, latitude, longitude, aemetId, seaId, shoreBearing }) => ({
      code,
      coordinates: [latitude, longitude],
      // Same 0-based index as `Beach.sea`
      sea: seaId - 1,
      ...(aemetId && { aemetId }),
      ...(shoreBearing != null && { shoreBearing }),
    }),
  )
}

export type BeachFlagTarget = {
  code: string
  name: string
  municipalityName: string
  sea: number
}

/**
 * The columns 112 flag matching needs for the whole coast, without the
 * relations getAllBeaches loads.
 */
export async function getBeachFlagTargets(): Promise<BeachFlagTarget[]> {
  const [rows, municipalities] = await Promise.all([
    db
      .select({
        code: schema.beaches.code,
        name: schema.beaches.name,
        municipalityId: schema.beaches.municipalityId,
        seaId: schema.beaches.seaId,
      })
      .from(schema.beaches),
    getMunicipalityMap(),
  ])

  return rows.map(({ code, name, municipalityId, seaId }) => ({
    code,
    name,
    municipalityName: municipalities.get(municipalityId - 1)?.name ?? '',
    sea: seaId - 1,
  }))
}

/**
 * Finds a beach by its unique code
 */
export async function getBeachByCode(code: string): Promise<Beach | undefined> {
  const dbBeach = await db.query.beaches.findFirst({
    where: eq(schema.beaches.code, code),
    with: {
      services: true,
      activities: true,
      tags: true,
    },
  })

  return dbBeach ? mapBeachFromDB(dbBeach) : undefined
}

/**
 * Returns a cached Map from slug to beach code.
 * Only fetches name+code columns (lightweight) and caches for the process lifetime.
 */
let slugToCodeCache: Map<string, string> | null = null
let legacySlugToSlugCache: Map<string, string> | null = null

async function getSlugToCodeMap(): Promise<Map<string, string>> {
  if (slugToCodeCache) return slugToCodeCache

  const rows = await db
    .select({ code: schema.beaches.code, name: schema.beaches.name })
    .from(schema.beaches)

  const index = buildSlugIndex(rows)
  slugToCodeCache = index.slugToCode
  legacySlugToSlugCache = index.retiredSlugToSlug
  return slugToCodeCache
}

/**
 * Maps a retired slug (one containing parentheses or periods) to its
 * current slug, or undefined when the slug was never retired.
 */
export async function getRenamedBeachSlug(
  slug: string,
): Promise<string | undefined> {
  await getSlugToCodeMap()
  return legacySlugToSlugCache?.get(slug)
}

/**
 * Finds a beach by its slug (normalized name).
 * Uses a cached slug→code map + direct DB query instead of loading all beaches.
 */
export async function getBeachBySlug(slug: string): Promise<Beach | undefined> {
  const map = await getSlugToCodeMap()
  const code = map.get(slug)
  if (!code) return undefined
  return getBeachByCode(code)
}

/**
 * Retrieves a municipality by its index (0-based)
 */
export async function getMunicipality(index: number): Promise<Municipality> {
  const dbMunicipality = await db.query.municipalities.findFirst({
    where: eq(schema.municipalities.id, index + 1), // Convert from 0-based to 1-based
  })

  if (!dbMunicipality) {
    throw new Error(`Municipality not found at index ${index}`)
  }

  return {
    name: dbMunicipality.name,
    id: dbMunicipality.ineCode,
  }
}

/**
 * Retrieves a service by its index (0-based)
 */
export async function getService(index: number): Promise<Service> {
  const dbService = await db.query.services.findFirst({
    where: eq(schema.services.id, index + 1), // Convert from 0-based to 1-based
  })

  if (!dbService) {
    throw new Error(`Service not found at index ${index}`)
  }

  return {
    id: dbService.serviceId,
    name: dbService.name,
    icon: dbService.icon,
  }
}

/**
 * Retrieves all municipalities from the database
 */
export async function getAllMunicipalities(): Promise<Municipality[]> {
  const dbMunicipalities = await db.query.municipalities.findMany({
    orderBy: (municipalities, { asc }) => [asc(municipalities.id)],
  })

  return dbMunicipalities.map((m) => ({
    name: m.name,
    id: m.ineCode,
  }))
}

/**
 * Returns a Map keyed by the 0-based municipality index used in Beach.municipality
 */
export async function getMunicipalityMap(): Promise<Map<number, Municipality>> {
  const dbMunicipalities = await db.query.municipalities.findMany({
    orderBy: (municipalities, { asc }) => [asc(municipalities.id)],
  })

  return new Map(
    dbMunicipalities.map((m, index) => [
      index,
      { name: m.name, id: m.ineCode },
    ]),
  )
}

/**
 * Retrieves all services from the database
 */
export async function getAllServices(): Promise<Service[]> {
  const dbServices = await db.query.services.findMany({
    orderBy: (services, { asc }) => [asc(services.id)],
  })

  return dbServices.map((s) => ({
    id: s.serviceId,
    name: s.name,
    icon: s.icon,
  }))
}

/**
 * Retrieves all activities from the database
 */
export async function getAllActivities(): Promise<Activity[]> {
  const dbActivities = await db.query.activities.findMany({
    orderBy: (activities, { asc }) => [asc(activities.id)],
  })

  return dbActivities.map((a) => ({
    id: a.activityId,
    name: a.name,
    icon: a.icon,
  }))
}

/**
 * Retrieves all tags from the database
 */
export async function getAllTags(): Promise<Tag[]> {
  const dbTags = await db.query.tags.findMany({
    orderBy: (tags, { asc }) => [asc(tags.id)],
  })

  return dbTags.map((t) => ({
    id: t.tagId,
    // Production rows predate the switch to Spanish sentence case
    name: t.name.charAt(0) + t.name.slice(1).toLowerCase(),
  }))
}

/**
 * Retrieves multiple beaches by their codes, in the order of `codes` (used for nearby beaches)
 */
export async function getNearbyBeaches(codes: string[]): Promise<Beach[]> {
  if (codes.length === 0) {
    return []
  }

  const dbBeaches = await db.query.beaches.findMany({
    where: inArray(schema.beaches.code, codes),
    with: {
      services: true,
      activities: true,
      tags: true,
    },
  })

  // `inArray` returns rows in table order; callers pass codes sorted by distance
  const beachesByCode = new Map(
    dbBeaches.map((dbBeach) => [dbBeach.code, mapBeachFromDB(dbBeach)]),
  )

  return codes.flatMap((code) => beachesByCode.get(code) ?? [])
}

/**
 * Finds a municipality by its slug
 */
export async function getMunicipalityBySlug(
  slug: string,
): Promise<{ municipality: Municipality; index: number } | undefined> {
  const municipalities = await getAllMunicipalities()
  const index = municipalities.findIndex((m) => municipalityToSlug(m) === slug)
  const municipality = municipalities[index]
  return municipality && { municipality, index }
}

/**
 * Retrieves all beaches for a given municipality (0-based index)
 */
export async function getBeachesByMunicipality(
  municipalityIndex: number,
): Promise<Beach[]> {
  const dbBeaches = await db.query.beaches.findMany({
    where: eq(schema.beaches.municipalityId, municipalityIndex + 1),
    with: { services: true, activities: true, tags: true },
  })
  return dbBeaches.map(mapBeachFromDB)
}

/**
 * Retrieves all seas from the database
 */
export async function getAllSeas(): Promise<Sea[]> {
  const dbSeas = await db.query.seas.findMany({
    orderBy: (seas, { asc }) => [asc(seas.id)],
  })

  return dbSeas.map((s) => ({
    name: s.name,
    jellyfishRisk: s.jellyfishRisk,
  }))
}

/** Hand-curated homepage selection; see `FEATURED_BEACH_CODES`. */
export async function getFeaturedBeaches(): Promise<Beach[]> {
  return selectFeaturedBeaches(await getAllBeaches())
}
