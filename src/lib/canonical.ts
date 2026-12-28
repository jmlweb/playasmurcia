import { DEFAULT_LOCALE, type Locale, LOCALES, OG_LOCALE } from '@/i18n/locale'
import { localizePath } from '@/i18n/paths'

// Fixed (not env-driven) so workers.dev previews still point at production
export const CANONICAL_ORIGIN = 'https://www.playasmurcia.com'

/**
 * Absolute canonical URL for an internal route path (`/playas/x`), in the
 * given locale. Query strings and hashes are dropped and the trailing slash
 * is normalised so it matches the sitemap `<loc>` entries.
 */
export function canonicalUrl(
  path: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const [pathname = ''] = path.split(/[?#]/)
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/'
  const normalized = localizePath(
    trimmed.startsWith('/') ? trimmed : `/${trimmed}`,
    locale,
  )
  return normalized === '/'
    ? `${CANONICAL_ORIGIN}/`
    : `${CANONICAL_ORIGIN}${normalized}`
}

export function canonicalLink(path: string, locale: Locale = DEFAULT_LOCALE) {
  return { rel: 'canonical', href: canonicalUrl(path, locale) }
}

export function ogUrlMeta(path: string, locale: Locale = DEFAULT_LOCALE) {
  return { property: 'og:url', content: canonicalUrl(path, locale) }
}

/**
 * `hreflang` annotations: every language version of the page, itself
 * included, plus `x-default` for visitors whose language has no version.
 */
export function alternateLinks(path: string) {
  return [
    ...LOCALES.map((locale) => ({
      rel: 'alternate',
      hrefLang: locale,
      href: canonicalUrl(path, locale),
    })),
    {
      rel: 'alternate',
      hrefLang: 'x-default',
      href: canonicalUrl(path, DEFAULT_LOCALE),
    },
  ]
}

/** Head `links` of an indexable page: canonical plus language alternates. */
export function pageLinks(path: string, locale: Locale) {
  return [canonicalLink(path, locale), ...alternateLinks(path)]
}

/** Head `meta` that depends on the page URL and language. */
export function pageUrlMeta(path: string, locale: Locale) {
  return [
    ogUrlMeta(path, locale),
    { property: 'og:locale', content: OG_LOCALE[locale] },
    ...LOCALES.filter((other) => other !== locale).map((other) => ({
      property: 'og:locale:alternate',
      content: OG_LOCALE[other],
    })),
  ]
}
