// FAMDIF field sheets published by ITREM, one per beach and season; see docs/data-schema.md.
import {
  DEFAULT_LOCALE,
  INTL_LOCALE,
  type Locale,
  type Messages,
} from '@/i18n/locale'

import accessibility from '../../data/accessibility.json'
import accessibilityEn from '../../data/translations/en/accessibility.json'

export type AssistedBathing = 'staff' | 'loan' | 'none'

export type AccessibilitySheet = {
  year: number
  /** FAMDIF category as written on the sheet, lower-cased */
  category: string
  /** staff = someone bathes the visitor; loan = chair lent, a companion bathes */
  assistedBathing?: AssistedBathing
  amphibiousChairs?: number
  amphibiousCrutches?: number
  walkway?: boolean
  adaptedToilets?: boolean
  adaptedChangingRooms?: boolean
  adaptedShade?: boolean
  /** In-sea platform with handrails and seats */
  adaptedBathingZone?: boolean
  season?: string
  hours?: string
  bookingNote?: string
  sourceUrl: string
  imagesUrl?: string
}

// The JSON widens the union fields to string, so the cast pins the sheet type
const sheets = accessibility.values as Record<string, AccessibilitySheet>

// English wording of the free-text fields; `hours` is stored ready to show
const sheetsEn: Record<string, { category: string; hours?: string }> =
  accessibilityEn

const longDate = (locale: Locale) =>
  new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

const sourceFor = (locale: Locale) => ({
  label: accessibility.source,
  fetchedOn: accessibility.fetchedOn,
  /** "8 de noviembre de 2026", the same in every time zone. */
  fetchedOnText: longDate(locale).format(
    new Date(`${accessibility.fetchedOn}T00:00:00Z`),
  ),
})

const sources: Messages<ReturnType<typeof sourceFor>> = {
  es: sourceFor('es'),
  en: sourceFor('en'),
}

export const accessibilitySource = sources[DEFAULT_LOCALE]

/** The source with its consultation date written in the given language. */
export const getAccessibilitySource = (locale: Locale = DEFAULT_LOCALE) =>
  sources[locale]

export const getAccessibilitySheet = (
  code: string,
  locale: Locale = DEFAULT_LOCALE,
): AccessibilitySheet | undefined => {
  const sheet = Object.hasOwn(sheets, code) ? sheets[code] : undefined
  const sheetEn = Object.hasOwn(sheetsEn, code) ? sheetsEn[code] : undefined
  if (!sheet || locale === DEFAULT_LOCALE || !sheetEn) return sheet
  const { category, hours } = sheetEn
  return { ...sheet, category, ...(hours !== undefined && { hours }) }
}
