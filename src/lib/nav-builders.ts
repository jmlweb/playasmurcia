import type { Beach, Municipality } from '@/types/beach'

import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'
import { getCollectionBySlug } from '@/lib/collections'
import { municipalityToSlug } from '@/lib/slugs'

export type NavMunicipality = {
  name: string
  slug: string
  beachCount: number
}

export type NavMunicipalityWithBlueFlag = NavMunicipality & {
  blueFlagCount: number
}

export type NavCharacteristic = {
  label: string
  slug: string
  href: string
  count: number
}

export type NavData = {
  municipalities: NavMunicipality[]
  characteristics: NavCharacteristic[]
}

export function buildMunicipalityNav(
  beaches: Beach[],
  municipalities: Municipality[],
): NavMunicipality[] {
  return municipalities.map((m, i) => ({
    name: m.name,
    slug: municipalityToSlug(m),
    beachCount: beaches.filter((b) => b.municipality === i).length,
  }))
}

export function buildMunicipalityNavWithBlueFlag(
  beaches: Beach[],
  municipalities: Municipality[],
): NavMunicipalityWithBlueFlag[] {
  return municipalities.map((m, i) => {
    const municipalityBeaches = beaches.filter((b) => b.municipality === i)
    return {
      name: m.name,
      slug: municipalityToSlug(m),
      beachCount: municipalityBeaches.length,
      blueFlagCount: municipalityBeaches.filter((b) =>
        b.certifications?.includes('blue-flag'),
      ).length,
    }
  })
}

// Alphabetical, not geographic: a coast-walk order was hard to scan. The Spanish
// collator ranks accented initials (Águilas) with their base letter.
const municipalityCollator = new Intl.Collator('es')

export function sortMunicipalitiesAlphabetically<T extends { name: string }>(
  items: readonly T[],
): T[] {
  return [...items].sort((a, b) => municipalityCollator.compare(a.name, b.name))
}

// Footer counts must match the collection pages they link to, so they reuse
// each collection's filter instead of duplicating the criteria here.
const FOOTER_COLLECTIONS = [
  { label: { es: 'Mar Menor', en: 'Mar Menor' }, slug: 'mar-menor' },
  {
    label: { es: 'Mediterráneo', en: 'Mediterranean' },
    slug: 'mar-mediterraneo',
  },
  { label: { es: 'Bandera Azul', en: 'Blue Flag' }, slug: 'bandera-azul' },
  { label: { es: 'Accesibles', en: 'Accessible' }, slug: 'accesibles' },
  { label: { es: 'Nudistas', en: 'Nudist' }, slug: 'playas-nudistas' },
  {
    label: { es: 'Para perros', en: 'For dogs' },
    slug: 'playas-para-perros',
  },
  { label: { es: 'Familiares', en: 'Family' }, slug: 'playas-familiares' },
] as const

/** `href` is the internal route path in every locale; links localize it. */
export function buildCharacteristicCounts(
  beaches: Beach[],
  locale: Locale = DEFAULT_LOCALE,
): NavCharacteristic[] {
  return FOOTER_COLLECTIONS.flatMap(({ label, slug }) => {
    const collection = getCollectionBySlug(slug)
    const count = collection ? beaches.filter(collection.filterFn).length : 0
    return count > 0
      ? [{ label: label[locale], slug, href: `/colecciones/${slug}`, count }]
      : []
  })
}

export function countBlueFlag(beaches: Beach[]): number {
  return beaches.filter((b) => b.certifications?.includes('blue-flag')).length
}
