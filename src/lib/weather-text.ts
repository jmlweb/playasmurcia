import { DEFAULT_LOCALE, type Locale } from '@/i18n/locale'

/**
 * Weather is fetched and edge-cached once, with Spanish text inside it (WMO
 * descriptions from open-meteo.ts, AEMET free text). The caches stay
 * language-neutral with Spanish as the canonical form, so other languages are
 * translated here, at display time.
 */

// Keys are the Spanish phrases in lower case
const SKY_DESCRIPTIONS_EN: Readonly<Record<string, string>> = {
  // WMO descriptions (open-meteo.ts)
  despejado: 'clear',
  'poco nuboso': 'mostly clear',
  'intervalos nubosos': 'partly cloudy',
  cubierto: 'overcast',
  niebla: 'fog',
  'niebla con escarcha': 'freezing fog',
  'llovizna débil': 'light drizzle',
  'llovizna moderada': 'moderate drizzle',
  'llovizna intensa': 'heavy drizzle',
  'lluvia débil': 'light rain',
  'lluvia moderada': 'moderate rain',
  'lluvia fuerte': 'heavy rain',
  'nevada débil': 'light snow',
  'nevada moderada': 'moderate snow',
  'nevada fuerte': 'heavy snow',
  'chubascos débiles': 'light showers',
  'chubascos moderados': 'moderate showers',
  'chubascos fuertes': 'heavy showers',
  tormenta: 'thunderstorm',
  'tormenta con granizo': 'thunderstorm with hail',
  'tormenta fuerte con granizo': 'severe thunderstorm with hail',
  desconocido: 'unknown',
  // AEMET beach forecast sky states
  nuboso: 'cloudy',
  'muy nuboso': 'very cloudy',
  'nuboso con lluvia': 'cloudy with rain',
  'muy nuboso con lluvia': 'very cloudy with rain',
  lluvia: 'rain',
  chubascos: 'showers',
  calima: 'haze',
}

// AEMET grades the swell with the same three words it uses for the wind
const WAVES_DESCRIPTIONS_EN: Readonly<Record<string, string>> = {
  débil: 'slight',
  moderado: 'moderate',
  fuerte: 'rough',
}

// Only the directions whose Spanish abbreviation differs (O is "oeste")
const COMPASS_ABBREVIATIONS_EN: Readonly<Record<string, string>> = {
  SO: 'SW',
  O: 'W',
  NO: 'NW',
}

// Own-property lookup: the text comes from upstream feeds, and a plain index
// would resolve names such as `constructor` to Object.prototype members
const pick = (
  map: Readonly<Record<string, string>>,
  key: string,
): string | undefined => (Object.hasOwn(map, key) ? map[key] : undefined)

const isCapitalized = (text: string): boolean => {
  const first = text.charAt(0)
  return first !== first.toLowerCase()
}

const capitalize = (text: string): string =>
  `${text.charAt(0).toUpperCase()}${text.slice(1)}`

// The sources disagree on case ("Despejado" from WMO, "despejado" from AEMET),
// so the translation keeps the case of the text it replaces
const translatePhrase = (
  text: string,
  locale: Locale,
  phrases: Readonly<Record<string, string>>,
): string => {
  if (locale === DEFAULT_LOCALE) return text
  const trimmed = text.trim()
  const translated = pick(phrases, trimmed.toLowerCase())
  if (translated === undefined) return text
  return isCapitalized(trimmed) ? capitalize(translated) : translated
}

/** Unknown phrases come back unchanged: Spanish beats no description at all. */
export function translateSkyDescription(
  text: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return translatePhrase(text, locale, SKY_DESCRIPTIONS_EN)
}

/** AEMET wave text ("Débil", "Moderado", "Fuerte"); unknown text is unchanged. */
export function translateWavesDescription(
  text: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return translatePhrase(text, locale, WAVES_DESCRIPTIONS_EN)
}

/** Short compass point for tight spaces: "SO" stays in Spanish, "SW" in English. */
export function formatCompassAbbreviation(
  direction: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (locale === DEFAULT_LOCALE) return direction
  return pick(COMPASS_ABBREVIATIONS_EN, direction.toUpperCase()) ?? direction
}
