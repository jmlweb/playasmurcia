import type { Beach } from '@/types/beach'

import { allCollections, filterBeachesByCollection } from '@/lib/collections'

// Heroes take only top-scored photos (daylight, water and sand visible)
const HERO_PICTURE_SCORE = 3

// Best-rated photo of the most recommended beach, so each card shows a real
// place instead of an empty colour band. `usedCodes` keeps covers distinct,
// since popular beaches belong to several collections.
export function pickCoverPicture(
  beaches: Beach[],
  usedCodes: Set<string>,
): string | undefined {
  return pickCoverBeach(beaches, usedCodes)?.pictures?.[0]
}

function pickCoverBeach(
  beaches: Beach[],
  usedCodes: Set<string>,
): Beach | undefined {
  const cover = beaches
    .filter((b) => b.pictures?.length && !usedCodes.has(b.code))
    .sort(
      (a, b) =>
        (b.pictureQualityScore ?? 0) - (a.pictureQualityScore ?? 0) ||
        b.recommendationScore - a.recommendationScore,
    )[0]
  if (!cover) return undefined
  usedCodes.add(cover.code)
  return cover
}

// One pass over every collection, seas first: they are the flagship
// collections, so they get the best photos. The index cards and the detail
// heroes both read from it, so a card and its page show the same beach.
export function assignCollectionCovers(
  beaches: Beach[],
): Map<string, Beach | undefined> {
  const usedCodes = new Set<string>()
  return new Map(
    allCollections.map((collection) => [
      collection.slug,
      pickCoverBeach(filterBeachesByCollection(beaches, collection), usedCodes),
    ]),
  )
}

// A hero needs a top-scored photo. The collection's own cover wins; when it
// scores lower, any top-scored member does, even one that covers another
// collection. Undefined means the page falls back to the shared hero.
export function pickCollectionHeroPicture(
  beaches: Beach[],
  slug: string,
): string | undefined {
  const cover = assignCollectionCovers(beaches).get(slug)
  if (cover?.pictureQualityScore === HERO_PICTURE_SCORE) {
    return cover.pictures?.[0]
  }
  const collection = allCollections.find((c) => c.slug === slug)
  if (!collection) return undefined
  return filterBeachesByCollection(beaches, collection)
    .filter(
      (b) => b.pictures?.length && b.pictureQualityScore === HERO_PICTURE_SCORE,
    )
    .sort((a, b) => b.recommendationScore - a.recommendationScore)[0]
    ?.pictures?.[0]
}
