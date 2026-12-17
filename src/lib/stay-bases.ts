// Hand-edited; see docs/data-schema.md (Stay bases).
import type { Beach } from '@/types/beach'

import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'
import {
  type CountedCollectionSlug,
  planningMessages,
} from '@/i18n/messages/planning'
import {
  getCollectionBySlug,
  SEA_MAR_MENOR,
  SEA_MEDITERRANEO,
} from '@/lib/collections'
import { getLifeguardSeason } from '@/lib/lifeguard-season'
import { formatWalkDistance, getTrainAccess } from '@/lib/train-access'

import curation from '../../data/stay-bases.json'
import curationEn from '../../data/translations/en/stay-bases.json'

export const GoodFor = {
  NINOS: 'ninos',
  CALAS: 'calas',
  SIN_COCHE: 'sin-coche',
  TRANQUILIDAD: 'tranquilidad',
  AMBIENTE: 'ambiente',
} as const
export type GoodFor = (typeof GoodFor)[keyof typeof GoodFor]

export const goodForLabels: Record<GoodFor, string> =
  planningMessages.es.goodFor

export type StayBase = {
  id: string
  name: string
  /** Zone ids from data/zones.json, in coast order */
  zones: string[]
  summary: string
  goodFor: GoodFor[]
  /** Beach code pinned by hand as the cover, when the automatic pick breaks the photo rule */
  coverBeachCode?: string
}

class UnknownGoodForError extends Error {
  constructor(base: string, value: string) {
    super(`Unknown goodFor "${value}" in stay base "${base}"`)
    this.name = 'UnknownGoodForError'
  }
}

const isGoodFor = (value: string): value is GoodFor =>
  Object.values<string>(GoodFor).includes(value)

export const stayBases: StayBase[] = curation.bases.map((base) => ({
  ...base,
  goodFor: base.goodFor.map((value) => {
    if (!isGoodFor(value)) throw new UnknownGoodForError(base.id, value)
    return value
  }),
}))

const copyEn: Readonly<Record<string, { name: string; summary: string }>> =
  curationEn

const stayBasesEn: StayBase[] = stayBases.map((base) => {
  const copy = Object.hasOwn(copyEn, base.id) ? copyEn[base.id] : undefined
  return copy ? { ...base, name: copy.name, summary: copy.summary } : base
})

/** The bases with their name and summary in the page language. */
export const getStayBases = (locale: Locale = DEFAULT_LOCALE): StayBase[] =>
  locale === DEFAULT_LOCALE ? stayBases : stayBasesEn

/** The first sentence of a summary and whatever follows it. */
export const splitSummary = (
  summary: string,
): { lead: string; rest: string } => {
  const end = summary.search(/(?<=[.!?])\s/)
  return end === -1
    ? { lead: summary, rest: '' }
    : { lead: summary.slice(0, end), rest: summary.slice(end).trim() }
}

export const stayBasesVerifiedOn = curation.verifiedOn

// Each count reuses the rule of the collection it links to, so the number on
// the card and the collection page never disagree
const COUNTED_COLLECTIONS: CountedCollectionSlug[] = [
  'playas-familiares',
  'calas-escondidas',
  'playas-tranquilas',
  'accesibles',
  'bandera-azul',
  'playas-para-perros',
]

export type BaseCount = { label: string; count: number }

export type BaseProfile = {
  base: StayBase
  beachCount: number
  mediterraneanCount: number
  marMenorCount: number
  /** Beaches with a lifeguard period in the Plan COPLA annex */
  lifeguardedCount: number
  /** Only the counts above zero */
  counts: BaseCount[]
  /** Cercanías station nearest to one of its beaches, with that distance */
  train: { station: string; distanceMeters: number } | undefined
  /** Municipality indices its beaches belong to, most beaches first */
  municipalities: number[]
  /** Best-rated beaches of the base */
  topBeaches: Beach[]
  /** Beach whose cover photo stands for the base: the pinned one, else best photo first, then best rated */
  coverBeach: Beach | undefined
}

const TOP_BEACH_COUNT = 3

const municipalitiesByBeachCount = (beaches: Beach[]): number[] => {
  const tally = new Map<number, number>()
  for (const { municipality } of beaches) {
    tally.set(municipality, (tally.get(municipality) ?? 0) + 1)
  }
  return [...tally.entries()]
    .sort(([, a], [, b]) => b - a)
    .map(([municipality]) => municipality)
}

export const buildBaseProfile = (
  base: StayBase,
  allBeaches: Beach[],
  locale: Locale = DEFAULT_LOCALE,
): BaseProfile => {
  const zones = new Set(base.zones)
  const beaches = allBeaches.filter(
    (beach) => beach.zone !== undefined && zones.has(beach.zone),
  )
  const labels = planningMessages[locale].collectionCounts
  const counts = COUNTED_COLLECTIONS.flatMap((slug) => {
    const collection = getCollectionBySlug(slug)
    const count = collection ? beaches.filter(collection.filterFn).length : 0
    return count > 0 ? [{ label: labels[slug], count }] : []
  })
  return {
    base,
    beachCount: beaches.length,
    mediterraneanCount: beaches.filter((b) => b.sea === SEA_MEDITERRANEO)
      .length,
    marMenorCount: beaches.filter((b) => b.sea === SEA_MAR_MENOR).length,
    lifeguardedCount: beaches.filter((b) => getLifeguardSeason(b.code)).length,
    counts,
    train: beaches
      .flatMap((beach) => {
        const access = getTrainAccess(beach.code)
        return access ? [access] : []
      })
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .map(({ station, distanceMeters }) => ({ station, distanceMeters }))
      .at(0),
    municipalities: municipalitiesByBeachCount(beaches),
    topBeaches: [...beaches]
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, TOP_BEACH_COUNT),
    coverBeach: beaches
      .filter((beach) => beach.pictures?.[0])
      .sort(
        (a, b) =>
          Number(b.code === base.coverBeachCode) -
            Number(a.code === base.coverBeachCode) ||
          (b.pictureQualityScore ?? 0) - (a.pictureQualityScore ?? 0) ||
          b.recommendationScore - a.recommendationScore,
      )
      .at(0),
  }
}

export const buildBaseProfiles = (
  beaches: Beach[],
  locale: Locale = DEFAULT_LOCALE,
): BaseProfile[] =>
  getStayBases(locale).map((base) => buildBaseProfile(base, beaches, locale))

/** Bases for each need, in the order of the label map; needs nobody covers drop out. */
export const groupBasesByGoodFor = (
  bases: StayBase[],
  locale: Locale = DEFAULT_LOCALE,
): { goodFor: GoodFor; label: string; bases: StayBase[] }[] =>
  Object.values(GoodFor).flatMap((goodFor) => {
    const matching = bases.filter((base) => base.goodFor.includes(goodFor))
    return matching.length > 0
      ? [
          {
            goodFor,
            label: planningMessages[locale].goodFor[goodFor],
            bases: matching,
          },
        ]
      : []
  })

const KILOMETRE_METRES = 1000
const WALK_ROUNDING_METRES = 50

/**
 * "unos 300 m" / "about 300 m" from the station to the nearest beach. The
 * Spanish wording belongs to `train-access`; only the English is built here.
 */
export const formatStationDistance = (
  meters: number,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  if (locale === DEFAULT_LOCALE) return formatWalkDistance(meters)
  return meters < KILOMETRE_METRES
    ? `about ${String(Math.round(meters / WALK_ROUNDING_METRES) * WALK_ROUNDING_METRES)} m`
    : `about ${(meters / KILOMETRE_METRES).toFixed(1)} km`
}
