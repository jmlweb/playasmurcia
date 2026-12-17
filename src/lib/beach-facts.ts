import { DEFAULT_LOCALE, type Locale, type Messages } from '@/i18n/locale'

// Index into data/seas.json; the lagoon is not exposed to open-sea waves
export const MAR_MENOR_SEA = 1

// Keys are the Spanish abbreviations the weather sources and caches use
const CompassDirections: Messages<Record<string, string>> = {
  es: {
    N: 'Norte',
    NE: 'Noreste',
    E: 'Este',
    SE: 'Sureste',
    S: 'Sur',
    SO: 'Suroeste',
    O: 'Oeste',
    NO: 'Noroeste',
    C: 'Calma',
  },
  en: {
    N: 'North',
    NE: 'Northeast',
    E: 'East',
    SE: 'Southeast',
    S: 'South',
    SO: 'Southwest',
    O: 'West',
    NO: 'Northwest',
    C: 'Calm',
  },
}

/** Spelled out because a bare "NO" reads as a negation in Spanish. */
export function formatCompassDirection(
  direction: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return CompassDirections[locale][direction.toUpperCase()] ?? direction
}

const UsualWaves: Messages<Record<string, string>> = {
  es: { TRANQUILO: 'Tranquilo', SUAVE: 'Suave', MODERADO: 'Moderado' },
  en: { TRANQUILO: 'Calm', SUAVE: 'Gentle', MODERADO: 'Moderate' },
}

/** Undefined for records without a real value such as "SIN DETERMINAR". */
export function formatUsualWaves(
  waves: string | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string | undefined {
  return waves ? UsualWaves[locale][waves] : undefined
}

const KILOMETRE_METRES = 1000

const DECIMAL_SEPARATOR: Messages<string> = { es: ',', en: '.' }

export function formatBeachLength(
  metres: number,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (metres < KILOMETRE_METRES) return `${metres} m`
  const kilometres = Math.round(metres / 100) / 10
  return `${String(kilometres).replace('.', DECIMAL_SEPARATOR[locale])} km`
}

/** One data field can hold several numbers, e.g. "968 47 37 07 / 112". */
export function parsePhoneNumbers(phone: string): string[] {
  return phone
    .split(/[/,]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
}

export const toTelHref = (phoneNumber: string): string =>
  `tel:${phoneNumber.replaceAll(' ', '')}`
