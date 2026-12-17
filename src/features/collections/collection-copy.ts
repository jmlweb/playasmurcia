import type { Collection, CollectionCopy } from '@/lib/collections'

import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'

/**
 * A collection's text in the page language. `slug` stays the internal Spanish
 * one in every locale: route params and `<Link>` use it, and the router
 * rewrite turns it into the public English slug.
 */
export function collectionCopy(
  collection: Collection,
  locale: Locale = DEFAULT_LOCALE,
): CollectionCopy {
  const { title, description, metaDescription } =
    locale === DEFAULT_LOCALE ? collection : collection.en
  return { slug: collection.slug, title, description, metaDescription }
}
