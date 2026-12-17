import type { Collection } from '@/lib/collections'
import type { Beach } from '@/types/beach'

import { allCollections, filterBeachesByCollection } from '@/lib/collections'

// Heroes take only top-scored photos (daylight, water and sand visible)
const HERO_PICTURE_SCORE = 3

// Beaches whose first photo scores 3 but breaks the photo rule, checked by eye:
// 562 Ensenada del Esparto (apartment blocks), 585 Las Salinas (blurred),
// 667 Barnuevo (overcast). They never stand for a collection.
const UNFIT_COVER_CODES = new Set(['562', '585', '667'])

const canCover = (beach: Beach) =>
  Boolean(beach.pictures?.length) && !UNFIT_COVER_CODES.has(beach.code)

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
    .filter((b) => canCover(b) && !usedCodes.has(b.code))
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
  // Pinned covers claim their beach first, so no automatic pick takes it
  const pinned = new Map(
    allCollections.flatMap((collection) => {
      const beach = pinnedCoverBeach(beaches, collection)
      if (!beach) return []
      usedCodes.add(beach.code)
      return [[collection.slug, beach] as const]
    }),
  )
  return new Map(
    allCollections.map((collection) => [
      collection.slug,
      pinned.get(collection.slug) ??
        pickCoverBeach(
          filterBeachesByCollection(beaches, collection),
          usedCodes,
        ),
    ]),
  )
}

// A pin that no longer names a member with a photo is ignored
function pinnedCoverBeach(
  beaches: Beach[],
  collection: Collection,
): Beach | undefined {
  if (!collection.coverBeachCode) return undefined
  return filterBeachesByCollection(beaches, collection).find(
    (b) => b.code === collection.coverBeachCode && b.pictures?.length,
  )
}

// A hero needs a top-scored photo or one pinned by hand. The collection's own
// cover wins; when it is automatic and scores lower, any top-scored member
// does, even one that covers another collection. Undefined means the page
// falls back to the shared hero.
export function pickCollectionHeroPicture(
  beaches: Beach[],
  slug: string,
): string | undefined {
  const collection = allCollections.find((c) => c.slug === slug)
  if (!collection) return undefined
  const cover = assignCollectionCovers(beaches).get(slug)
  if (
    cover &&
    (cover.pictureQualityScore === HERO_PICTURE_SCORE ||
      cover.code === collection.coverBeachCode)
  ) {
    return cover.pictures?.[0]
  }
  return filterBeachesByCollection(beaches, collection)
    .filter((b) => canCover(b) && b.pictureQualityScore === HERO_PICTURE_SCORE)
    .sort((a, b) => b.recommendationScore - a.recommendationScore)[0]
    ?.pictures?.[0]
}
