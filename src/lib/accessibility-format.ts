// Turns the raw strings of the FAMDIF sheets (data/accessibility.json) into the
// site's own wording: long Spanish dates and HH:MM–HH:MM ranges, as in the
// lifeguard hours, and a plain reading of each category.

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
 * A string in any other shape comes back unchanged, with no year.
 */
export const formatAccessibilitySeason = (season: string): FormattedSeason => {
  const raw = decodeEntities(season).trim()
  const match = SEASON_PATTERN.exec(raw)
  if (!match) return { text: raw }
  const [, fromDay, fromMonth, fromYear, toDay, toMonth, toYear] = match
  const from = longDay(fromDay, fromMonth)
  const to = longDay(toDay, toMonth)
  if (!from || !to) return { text: raw }
  const endYear = fullYear(toYear)
  const startYear = fullYear(fromYear)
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
 */
export const formatAccessibilityHours = (hours: string): string => {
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
        sentence.length > 0 &&
        !(index > 0 && all[index - 1].endsWith(sentence)),
    )
    .join('. ')
}

const NO_ACCESS_READING =
  'En silla de ruedas no se puede entrar en la playa, ni siquiera con acompañante.'

// Definitions from "Plan regional de accesibilidad en las playas de la Región
// de Murcia" (FAMDIF/COCEMFE-Murcia and ITREM, summer 2026), section 1
const ACCESS_READINGS: [pattern: RegExp, reading: string][] = [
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
]

const EQUIPMENT_READINGS: [pattern: RegExp, reading: string][] = [
  [/sin equipamientos/, 'No tiene equipamiento adaptado que se pueda usar.'],
  [/parcialmente equipada/, 'Tiene parte del equipamiento adaptado.'],
  [
    /equipada/,
    'Tiene todo el equipamiento adaptado: aseo, sombra, pasarela, aparcamiento reservado y apoyo al baño.',
  ],
]

const BATHING_READING = 'Hay personal que ayuda a bañarse en silla anfibia.'

const firstReading = (
  category: string,
  readings: [RegExp, string][],
): string | undefined =>
  readings.find(([pattern]) => pattern.test(category))?.[1]

// Some sheets rate two stretches of the beach in one string
const RATES_SEVERAL_ZONES = /\bzona\b|levante|poniente|punto \d/

/**
 * What a FAMDIF category means for a wheelchair user, in one line. Undefined
 * when the category has none of the known terms.
 */
export const explainAccessibilityCategory = (
  category: string,
): string | undefined => {
  const text = category.toLowerCase()
  if (RATES_SEVERAL_ZONES.test(text)) {
    return 'La valoración cambia según la zona de la playa; la ficha de ITREM describe cada una.'
  }
  // Equipment nobody in a wheelchair can reach is not worth listing as a plus
  if (text.includes('no accesible')) {
    return text.includes('equipada')
      ? `${NO_ACCESS_READING.slice(0, -1)}, aunque tiene equipamiento adaptado.`
      : NO_ACCESS_READING
  }
  const readings = [
    firstReading(text, ACCESS_READINGS),
    firstReading(text, EQUIPMENT_READINGS),
    text.includes('baño asistido') ? BATHING_READING : undefined,
  ].filter((reading): reading is string => reading !== undefined)
  return readings.length > 0 ? readings.join(' ') : undefined
}
