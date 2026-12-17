// Hand-edited; see docs/data-schema.md (Stay bases).
import type { Beach } from '@/types/beach'

import {
  getCollectionBySlug,
  SEA_MAR_MENOR,
  SEA_MEDITERRANEO,
} from '@/lib/collections'
import { getLifeguardSeason } from '@/lib/lifeguard-season'
import { getTrainAccess } from '@/lib/train-access'

import curation from '../../data/stay-bases.json'

export const GoodFor = {
  NINOS: 'ninos',
  CALAS: 'calas',
  SIN_COCHE: 'sin-coche',
  TRANQUILIDAD: 'tranquilidad',
  AMBIENTE: 'ambiente',
} as const
export type GoodFor = (typeof GoodFor)[keyof typeof GoodFor]

export const goodForLabels: Record<GoodFor, string> = {
  ninos: 'Con niños pequeños',
  calas: 'Calas y snorkel',
  'sin-coche': 'Sin coche',
  tranquilidad: 'Tranquilidad',
  ambiente: 'Playa con ambiente',
}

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
const COUNTED_COLLECTIONS = [
  { slug: 'playas-familiares', label: 'Familiares' },
  { slug: 'calas-escondidas', label: 'Calas escondidas' },
  { slug: 'playas-tranquilas', label: 'Tranquilas' },
  { slug: 'accesibles', label: 'Accesibles' },
  { slug: 'bandera-azul', label: 'Bandera Azul' },
  { slug: 'playas-para-perros', label: 'Para perros' },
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
): BaseProfile => {
  const zones = new Set(base.zones)
  const beaches = allBeaches.filter(
    (beach) => beach.zone !== undefined && zones.has(beach.zone),
  )
  const counts = COUNTED_COLLECTIONS.flatMap(({ slug, label }) => {
    const collection = getCollectionBySlug(slug)
    const count = collection ? beaches.filter(collection.filterFn).length : 0
    return count > 0 ? [{ label, count }] : []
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

export const buildBaseProfiles = (beaches: Beach[]): BaseProfile[] =>
  stayBases.map((base) => buildBaseProfile(base, beaches))

/** Bases for each need, in the order of the label map; needs nobody covers drop out. */
export const groupBasesByGoodFor = (
  bases: StayBase[],
): { goodFor: GoodFor; label: string; bases: StayBase[] }[] =>
  Object.values(GoodFor).flatMap((goodFor) => {
    const matching = bases.filter((base) => base.goodFor.includes(goodFor))
    return matching.length > 0
      ? [{ goodFor, label: goodForLabels[goodFor], bases: matching }]
      : []
  })
