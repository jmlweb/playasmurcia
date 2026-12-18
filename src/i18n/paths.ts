import { allCollections } from '@/lib/collections'

import { DEFAULT_LOCALE, Locale } from './locale'

/**
 * Routes are defined once, with Spanish paths (`src/routes/`). English pages
 * live under `/en` with translated path words; the router rewrite and the
 * helpers below convert between the public URL and the internal route path.
 */
const EN_PREFIX = '/en'

// First path segment, internal (Spanish) → English. `gr-92` is the same in both.
const SEGMENTS_ES_TO_EN: Readonly<Record<string, string>> = {
  playas: 'beaches',
  municipios: 'municipalities',
  colecciones: 'collections',
  explorar: 'explore',
  'cuando-ir': 'when-to-go',
  'donde-alojarse': 'where-to-stay',
}

const invert = (map: Readonly<Record<string, string>>) =>
  Object.fromEntries(Object.entries(map).map(([key, value]) => [value, key]))

const SEGMENTS_EN_TO_ES: Readonly<Record<string, string>> =
  invert(SEGMENTS_ES_TO_EN)

const COLLECTIONS_SEGMENT = 'colecciones'

const COLLECTION_SLUGS_ES_TO_EN: Readonly<Record<string, string>> =
  Object.fromEntries(
    allCollections.map((collection) => [collection.slug, collection.en.slug]),
  )

const COLLECTION_SLUGS_EN_TO_ES: Readonly<Record<string, string>> = invert(
  COLLECTION_SLUGS_ES_TO_EN,
)

// Own-property lookup: path segments come from the URL, and a plain index
// would resolve names such as `constructor` to Object.prototype members
const lookup = (
  map: Readonly<Record<string, string>>,
  key: string,
): string | undefined => (Object.hasOwn(map, key) ? map[key] : undefined)

const translateSegments = (
  pathname: string,
  segments: Readonly<Record<string, string>>,
  collectionSlugs: Readonly<Record<string, string>>,
  isCollections: (segment: string) => boolean,
): string => {
  const [, first = '', second, ...rest] = pathname.split('/')
  const translated = [
    lookup(segments, first) ?? first,
    ...(second === undefined
      ? []
      : [
          isCollections(first)
            ? (lookup(collectionSlugs, second) ?? second)
            : second,
        ]),
    ...rest,
  ]
  return `/${translated.join('/')}`
}

const hasEnglishPrefix = (pathname: string): boolean =>
  pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`)

/** Public pathname → the locale it belongs to and the internal route pathname. */
export function delocalizePath(publicPathname: string): {
  locale: Locale
  path: string
} {
  if (!hasEnglishPrefix(publicPathname)) {
    return { locale: DEFAULT_LOCALE, path: publicPathname }
  }
  const rest = publicPathname.slice(EN_PREFIX.length) || '/'
  return {
    locale: Locale.EN,
    path: translateSegments(
      rest,
      SEGMENTS_EN_TO_ES,
      COLLECTION_SLUGS_EN_TO_ES,
      (segment) => lookup(SEGMENTS_EN_TO_ES, segment) === COLLECTIONS_SEGMENT,
    ),
  }
}

/** Internal route pathname → public pathname in the given locale. */
export function localizePath(internalPathname: string, locale: Locale): string {
  if (locale === DEFAULT_LOCALE) return internalPathname
  const translated = translateSegments(
    internalPathname,
    SEGMENTS_ES_TO_EN,
    COLLECTION_SLUGS_ES_TO_EN,
    (segment) => segment === COLLECTIONS_SEGMENT,
  )
  return translated === '/' ? EN_PREFIX : `${EN_PREFIX}${translated}`
}

/** Internal href (pathname plus optional query and hash) → public href. */
export function localizeHref(internalHref: string, locale: Locale): string {
  const cut = internalHref.search(/[?#]/)
  return cut === -1
    ? localizePath(internalHref, locale)
    : `${localizePath(internalHref.slice(0, cut), locale)}${internalHref.slice(cut)}`
}

/**
 * The one public pathname a page may be served at, when the requested one is
 * another spelling of it (`/en/`, `/en/explore/`, `/en//explore`, `/en/playas/x`); `null` when
 * it is already canonical. Only English URLs are redirected: Spanish URLs keep
 * the behaviour they had before the English version.
 */
export function canonicalPublicPath(publicPathname: string): string | null {
  if (!hasEnglishPrefix(publicPathname)) return null
  // Repeated slashes anywhere, and any trailing one, are other spellings
  const { locale, path } = delocalizePath(
    publicPathname.replace(/\/{2,}/g, '/').replace(/\/$/, ''),
  )
  const canonical = localizePath(path, locale)
  return canonical === publicPathname ? null : canonical
}
