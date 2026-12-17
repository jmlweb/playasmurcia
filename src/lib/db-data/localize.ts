import type { Activity, Beach, Sea, Service, Tag } from '@/types/beach'

import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'
import {
  ACTIVITY_NAMES_EN,
  SEA_NAMES_EN,
  SERVICE_NAMES_EN,
  SOIL_TYPES_EN,
  TAG_NAMES_EN,
} from '@/i18n/messages/catalog'

import beachTranslations from '../../../data/translations/en/beaches.json'

/**
 * The database holds Spanish text only. These overlays turn its rows into the
 * requested language at read time. Server-only: `beaches.json` is ~100 KB, so
 * import this module inside server-function handlers, never from a component.
 */
type BeachCopy = { description: string; access: string }

const BEACH_COPY_EN: Readonly<Record<string, BeachCopy>> = beachTranslations

// Own-property lookup: some keys come from data, and a plain index would
// resolve names such as `constructor` to Object.prototype members
const pick = <T>(
  map: Readonly<Record<string, T>>,
  key: string,
): T | undefined => (Object.hasOwn(map, key) ? map[key] : undefined)

export function localizeBeach(beach: Beach, locale: Locale): Beach
export function localizeBeach(
  beach: Beach | undefined,
  locale: Locale,
): Beach | undefined
export function localizeBeach(
  beach: Beach | undefined,
  locale: Locale,
): Beach | undefined {
  if (!beach || locale === DEFAULT_LOCALE) return beach
  const copy = pick(BEACH_COPY_EN, beach.code)
  // Spanish search keywords and meta copy must not leak into English pages
  const { seoKeywords: _seoKeywords, metaDescription: _meta, ...rest } = beach
  return {
    ...rest,
    soilType: pick(SOIL_TYPES_EN, beach.soilType) ?? beach.soilType,
    ...(copy && { description: copy.description, access: copy.access }),
  }
}

export const localizeBeaches = (beaches: Beach[], locale: Locale): Beach[] =>
  locale === DEFAULT_LOCALE
    ? beaches
    : beaches.map((beach) => localizeBeach(beach, locale))

const withNames = <T extends { name: string }>(
  items: T[],
  locale: Locale,
  names: Readonly<Record<string, string>>,
  keyOf: (item: T) => string,
): T[] =>
  locale === DEFAULT_LOCALE
    ? items
    : items.map((item) => ({
        ...item,
        name: pick(names, keyOf(item)) ?? item.name,
      }))

export const localizeTags = (tags: Tag[], locale: Locale): Tag[] =>
  withNames(tags, locale, TAG_NAMES_EN, (tag) => tag.id)

export const localizeServices = (
  services: Service[],
  locale: Locale,
): Service[] =>
  withNames(services, locale, SERVICE_NAMES_EN, (service) => service.id)

export const localizeActivities = (
  activities: Activity[],
  locale: Locale,
): Activity[] =>
  withNames(activities, locale, ACTIVITY_NAMES_EN, (activity) => activity.id)

export const localizeSeas = (seas: Sea[], locale: Locale): Sea[] =>
  withNames(seas, locale, SEA_NAMES_EN, (sea) => sea.name)
