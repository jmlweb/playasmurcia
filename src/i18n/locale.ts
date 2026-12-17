export const Locale = { ES: 'es', EN: 'en' } as const
export type Locale = (typeof Locale)[keyof typeof Locale]

export const LOCALES: readonly Locale[] = [Locale.ES, Locale.EN]

/** Spanish keeps the unprefixed URLs that were indexed before English existed. */
export const DEFAULT_LOCALE: Locale = Locale.ES

export const OG_LOCALE: Readonly<Record<Locale, string>> = {
  es: 'es_ES',
  en: 'en_GB',
}

/** BCP 47 tags for `Intl` formatters. */
export const INTL_LOCALE: Readonly<Record<Locale, string>> = {
  es: 'es-ES',
  en: 'en-GB',
}

/** One copy of a message set per locale; the shared type makes a missing key a type error. */
export type Messages<T> = Readonly<Record<Locale, T>>

/** Coerces untrusted input (server-function payloads) to a supported locale. */
export const toLocale = (value: unknown): Locale =>
  LOCALES.find((locale) => locale === value) ?? DEFAULT_LOCALE

export const otherLocale = (locale: Locale): Locale =>
  locale === Locale.ES ? Locale.EN : Locale.ES
