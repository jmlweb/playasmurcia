// Small per-beach facts bundled at build time (see LRN-027): no DB column, no migration.
import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'

import accessRestrictions from '../../data/access-restrictions.json'
import smokeFreeBeaches from '../../data/smoke-free-beaches.json'
import accessRestrictionsEn from '../../data/translations/en/access-restrictions.json'
import smokeFreeBeachesEn from '../../data/translations/en/smoke-free-beaches.json'

export type SmokeFreeEntry = {
  /** Beach name as the regional list writes it */
  name: string
  /** Covered stretch when the list names only part of the beach */
  stretch?: string
}

export type AccessRestriction = {
  /** Year the rule was published for */
  year: number
  /** Whether a new order is published each year */
  recurring: boolean
  summary: string
  shuttle?: string
  sourceLabel: string
  sourceUrl: string
  shuttleSourceLabel?: string
  shuttleSourceUrl?: string
}

const smokeFreeValues: Record<string, SmokeFreeEntry> = smokeFreeBeaches.values
const accessValues: Record<string, AccessRestriction> =
  accessRestrictions.values

// English copy of the prose fields, keyed like the Spanish values
const smokeFreeValuesEn: Record<string, { stretch: string }> =
  smokeFreeBeachesEn
const accessValuesEn: Record<
  string,
  {
    summary: string
    shuttle?: string
    sourceLabel: string
    shuttleSourceLabel?: string
  }
> = accessRestrictionsEn

// Own-property lookup: codes come from data, and a plain index would resolve
// names such as `constructor` to Object.prototype members
const pick = <T>(
  map: Readonly<Record<string, T>>,
  key: string,
): T | undefined => (Object.hasOwn(map, key) ? map[key] : undefined)

export const smokeFreeSource = {
  label: smokeFreeBeaches.source,
  url: smokeFreeBeaches.sourceUrl,
  listDate: smokeFreeBeaches.listDate,
}

export const getSmokeFreeEntry = (
  code: string,
  locale: Locale = DEFAULT_LOCALE,
): SmokeFreeEntry | undefined => {
  const entry = pick(smokeFreeValues, code)
  const english =
    locale === DEFAULT_LOCALE ? undefined : pick(smokeFreeValuesEn, code)
  return entry && english ? { ...entry, stretch: english.stretch } : entry
}

export const getAccessRestriction = (
  code: string,
  locale: Locale = DEFAULT_LOCALE,
): AccessRestriction | undefined => {
  const restriction = pick(accessValues, code)
  const english =
    locale === DEFAULT_LOCALE ? undefined : pick(accessValuesEn, code)
  if (!restriction || !english) return restriction
  const { summary, shuttle, sourceLabel, shuttleSourceLabel } = english
  return {
    ...restriction,
    summary,
    sourceLabel,
    ...(shuttle !== undefined && { shuttle }),
    ...(shuttleSourceLabel !== undefined && { shuttleSourceLabel }),
  }
}
