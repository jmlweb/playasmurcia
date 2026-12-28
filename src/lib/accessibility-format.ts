// Turns the raw strings of the FAMDIF sheets (data/accessibility.json) into the
// site's own wording: long Spanish dates and HH:MM–HH:MM ranges, as in the
// lifeguard hours, and a plain reading of each category. In English the
// category and the hours come already worded from the translation overlay
// (data/translations/en/accessibility.json); only the season is built here.
import { DEFAULT_LOCALE, type Locale, type Messages } from '@/i18n/locale'

const MONTH_NAMES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const HTML_ENTITIES: Record<string, string> = {
  '&ntilde;': 'ñ',
  '&Ntilde;': 'Ñ',
  '&aacute;': 'á',
  '&eacute;': 'é',
  '&iacute;': 'í',
  '&oacute;': 'ó',
  '&uacute;': 'ú',
  '&Aacute;': 'Á',
  '&Eacute;': 'É',
  '&Iacute;': 'Í',
  '&Oacute;': 'Ó',
  '&Uacute;': 'Ú',
  '&uuml;': 'ü',
  '&amp;': '&',
  '&nbsp;': ' ',
}

const decodeEntities = (text: string): string =>
  text.replace(/&[a-zA-Z]+;/g, (entity) => HTML_ENTITIES[entity] ?? entity)

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1)

const longDay = (day: string, month: string): string | undefined => {
  const name = MONTH_NAMES[Number(month) - 1]
  return name ? `${String(Number(day))} de ${name}` : undefined
}

const padHour = (hour: string): string => hour.padStart(2, '0')

// "Del 13 de junio al 30 de junio" reads better as "Del 13 al 30 de junio"
const mergeSameMonth = (text: string): string =>
  text.replace(
    /(\d{1,2}) de ([a-z]+) (al) (\d{1,2}) de \2\b/g,
    '$1 $3 $4 de $2',
  )

// English dates have no "de": "15 June", and "13 to 30 June" in one month
const longDayEn = (day: string, month: string): string | undefined => {
  const name = MONTH_NAMES_EN[Number(month) - 1]
  return name ? `${String(Number(day))} ${name}` : undefined
}

const mergeSameMonthEn = (text: string): string =>
  text.replace(/(\d{1,2}) ([A-Z][a-z]+) to (\d{1,2}) \2\b/g, '$1 to $3 $2')

export type FormattedSeason = {
  text: string
  /** Year the dates belong to; undefined when the source string was kept as is */
  year?: number
}

const SEASON_PATTERN =
  /^del (\d{1,2})\/(\d{1,2})\/(\d{2,4}) al (\d{1,2})\/(\d{1,2})\/(\d{2,4})$/i

const fullYear = (year: string): number =>
  year.length === 2 ? 2000 + Number(year) : Number(year)

/**
 * "Del 15/06/24 al 01/10/24" becomes "Del 15 de junio al 1 de octubre de 2024".
 * In English, "15 June to 1 October 2024".
 * A string in any other shape comes back unchanged, with no year.
 */
export const formatAccessibilitySeason = (
  season: string,
  locale: Locale = DEFAULT_LOCALE,
): FormattedSeason => {
  const raw = decodeEntities(season).trim()
  const match = SEASON_PATTERN.exec(raw)
  if (!match) return { text: raw }
  const [
    ,
    fromDay = '',
    fromMonth = '',
    fromYear = '',
    toDay = '',
    toMonth = '',
    toYear = '',
  ] = match
  const toLongDay = locale === 'en' ? longDayEn : longDay
  const from = toLongDay(fromDay, fromMonth)
  const to = toLongDay(toDay, toMonth)
  if (!from || !to) return { text: raw }
  const endYear = fullYear(toYear)
  const startYear = fullYear(fromYear)
  if (locale === 'en') {
    const text =
      startYear === endYear
        ? mergeSameMonthEn(`${from} to ${to} ${String(endYear)}`)
        : `${from} ${String(startYear)} to ${to} ${String(endYear)}`
    return { text, year: endYear }
  }
  const text =
    startYear === endYear
      ? mergeSameMonth(`Del ${from} al ${to} de ${String(endYear)}`)
      : `Del ${from} de ${String(startYear)} al ${to} de ${String(endYear)}`
  return { text, year: endYear }
}

// Leftovers of the calendar widget on the ITREM page
const WIDGET_NOISE = [
  /Lunes - Martes - Mi[eé]rcoles - Jueves - Viernes - S[aá]bado - Domingo/gi,
  /Desde:\s*\d{1,2}\/\d{1,2}\/\d{4}\s*Hasta:\s*\d{1,2}\/\d{1,2}\/\d{4}/gi,
  /Desde:\s*\d{1,2}[:.]\d{2}\s*Hasta:\s*\d{1,2}[:.]\d{2}/gi,
]

const TIME_RANGE =
  /(?:\bde\s+)?(\d{1,2})[:.](\d{2})\s*h?\.?\s*a\s+(\d{1,2})[:.](\d{2})(?:\s*h\b)?/gi

/**
 * Rewrites the free text of the "hours" field: dates as "1 de julio", time
 * ranges as "11:00–19:00" and one sentence per period, e.g.
 * "Del 1 de julio al 31 de agosto: 11:00–19:00". Words the sheet adds around
 * them (places, "fines de semana de junio") are kept.
 *
 * The rules read Spanish, so English text passes through: the overlay stores
 * it in its final wording.
 */
export const formatAccessibilityHours = (
  hours: string,
  locale: Locale = DEFAULT_LOCALE,
): string => {
  if (locale !== DEFAULT_LOCALE) return hours.trim()
  const cleaned = WIDGET_NOISE.reduce(
    (text, noise) => text.replace(noise, ' '),
    decodeEntities(hours),
  )
  const text = cleaned
    .replace(
      TIME_RANGE,
      (_match, h1: string, m1: string, h2: string, m2: string) =>
        `${padHour(h1)}:${m1}–${padHour(h2)}:${m2}`,
    )
    .replace(
      /(?<![\d/])(\d{1,2})\/(\d{1,2})(?!\/|\d)/g,
      (match, day: string, month: string) => longDay(day, month) ?? match,
    )
    // "Del 30 de mayo a 30 de junio" is a slip for "al"
    .replace(/(de [a-z]+) a (\d{1,2} de )/g, '$1 al $2')
    // The dates and their hours are one fact: "… de agosto: 11:00–19:00"
    .replace(/(de [a-z]+)[\s.,]*(\d{2}:\d{2}–)/g, '$1: $2')
    // A new period or a new place starts a new sentence
    .replace(/\s+\/\s+/g, '. ')
    .replace(/(\d{2}:\d{2})[\s.]*(?=[A-ZÁÉÍÓÚ])/g, '$1. ')
    // Typo on one sheet
    .replace(/\bdel la\b/g, 'de la')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,:])/g, '$1')
    .replace(/\.{2,}/g, '.')
    .trim()
    .replace(/\.$/, '')

  // The sheet sometimes prints a period twice in a row. Only a repeat of the
  // sentence just before is dropped: the same dates can be right for two places.
  return mergeSameMonth(text)
    .split(/\.\s+/)
    .map((sentence) => capitalize(sentence.trim()))
    .filter(
      (sentence, index, all) =>
        sentence.length > 0 && !all[index - 1]?.endsWith(sentence),
    )
    .join('. ')
}

type Reading = [pattern: RegExp, reading: string]

// The terms each language's category strings are written with, and the
// reading of each. The English terms are the ones the translation overlay uses.
type CategoryReadings = {
  // Some sheets rate two stretches of the beach in one string
  ratesSeveralZones: RegExp
  severalZones: string
  notAccessible: string
  equipped: string
  noAccess: string
  noAccessButEquipped: string
  access: Reading[]
  equipment: Reading[]
  assistedBathing: string
  bathing: string
}

const NO_ACCESS_READING =
  'En silla de ruedas no se puede entrar en la playa, ni siquiera con acompañante.'

const NO_ACCESS_READING_EN =
  'A wheelchair cannot get onto the beach, not even with a companion.'

// Definitions from "Plan regional de accesibilidad en las playas de la Región
// de Murcia" (FAMDIF/COCEMFE-Murcia and ITREM, summer 2026), section 1
const CATEGORY_READINGS: Messages<CategoryReadings> = {
  es: {
    ratesSeveralZones: /\bzona\b|levante|poniente|punto \d/,
    severalZones:
      'La valoración cambia según la zona de la playa; la ficha de ITREM describe cada una.',
    notAccessible: 'no accesible',
    equipped: 'equipada',
    noAccess: NO_ACCESS_READING,
    noAccessButEquipped: `${NO_ACCESS_READING.slice(0, -1)}, aunque tiene equipamiento adaptado.`,
    access: [
      [
        /no practicable/,
        'El acceso tiene obstáculos, como rampas muy inclinadas o escalones: en silla de ruedas hace falta siempre un acompañante.',
      ],
      [
        /punto accesible/,
        'Se puede usar en silla de ruedas sin ayuda: el itinerario, la sombra, el aseo, el vestuario y la ducha cumplen la norma.',
      ],
      [
        /practicable/,
        'Se puede usar en silla de ruedas sin ayuda o con la ayuda puntual de un acompañante.',
      ],
    ],
    equipment: [
      [
        /sin equipamientos/,
        'No tiene equipamiento adaptado que se pueda usar.',
      ],
      [/parcialmente equipada/, 'Tiene parte del equipamiento adaptado.'],
      [
        /equipada/,
        'Tiene todo el equipamiento adaptado: aseo, sombra, pasarela, aparcamiento reservado y apoyo al baño.',
      ],
    ],
    assistedBathing: 'baño asistido',
    bathing: 'Hay personal que ayuda a bañarse en silla anfibia.',
  },
  en: {
    ratesSeveralZones: /\barea\b|levante|poniente|point \d/,
    severalZones:
      'The rating changes from one area of the beach to another; the ITREM sheet describes each one.',
    notAccessible: 'not accessible',
    equipped: 'equipped',
    noAccess: NO_ACCESS_READING_EN,
    noAccessButEquipped: `${NO_ACCESS_READING_EN.slice(0, -1)}, although it has adapted equipment.`,
    access: [
      [
        /not practicable/,
        'The access has obstacles, such as very steep ramps or steps: a wheelchair user always needs a companion.',
      ],
      [
        /accessible point/,
        'It can be used in a wheelchair without help: the route, shade, toilet, changing room and shower meet the standard.',
      ],
      [
        /practicable/,
        'It can be used in a wheelchair without help or with occasional help from a companion.',
      ],
    ],
    equipment: [
      [/no equipment/, 'It has no adapted equipment that can be used.'],
      [/partly equipped/, 'It has part of the adapted equipment.'],
      [
        /equipped/,
        'It has all the adapted equipment: toilet, shade, walkway, reserved parking and bathing support.',
      ],
    ],
    assistedBathing: 'assisted bathing',
    bathing: 'Staff help you bathe in an amphibious chair.',
  },
}

const firstReading = (
  category: string,
  readings: Reading[],
): string | undefined =>
  readings.find(([pattern]) => pattern.test(category))?.[1]

/**
 * What a FAMDIF category means for a wheelchair user, in one line. Undefined
 * when the category has none of the known terms. The category must be in
 * the language of `locale` (see `getAccessibilitySheet`).
 */
export const explainAccessibilityCategory = (
  category: string,
  locale: Locale = DEFAULT_LOCALE,
): string | undefined => {
  const terms = CATEGORY_READINGS[locale]
  const text = category.toLowerCase()
  if (terms.ratesSeveralZones.test(text)) return terms.severalZones
  // Equipment nobody in a wheelchair can reach is not worth listing as a plus
  if (text.includes(terms.notAccessible)) {
    return text.includes(terms.equipped)
      ? terms.noAccessButEquipped
      : terms.noAccess
  }
  const readings = [
    firstReading(text, terms.access),
    firstReading(text, terms.equipment),
    text.includes(terms.assistedBathing) ? terms.bathing : undefined,
  ].filter((reading): reading is string => reading !== undefined)
  return readings.length > 0 ? readings.join(' ') : undefined
}
