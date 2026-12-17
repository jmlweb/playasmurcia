// Curated from the ITREM guide; see docs/data-schema.md (GR-92 trail).
import { DEFAULT_LOCALE, type Locale, type Messages } from '@/i18n/locale'

import trail from '../../data/gr92.json'
import trailEn from '../../data/translations/en/gr92.json'

export type Gr92Stage = {
  number: number
  /** Stage points as the guide names them */
  route: string
  km: number
  difficulty: string
  duration: string
}

export const GR92_PATH = '/gr-92'

export const gr92 = {
  source: { label: trail.source, url: trail.sourceUrl, year: trail.sourceYear },
  stagesBy: trail.stagesBy,
  /** The guide's own wording; the stage lengths add up to 179.55 km */
  lengthText: trail.lengthText,
  start: trail.start,
  end: trail.end,
  stages: trail.stages satisfies Gr92Stage[],
}

export type Gr92 = typeof gr92

// English copy of the prose fields, keyed `_meta`, `stage-<number>` and
// `beach-<code>` (see scripts/translation-sources.ts)
type Gr92Copy = {
  source?: string
  lengthText?: string
  start?: string
  end?: string
  route?: string
  note?: string
}

const copyEn: Readonly<Record<string, Gr92Copy>> = trailEn

const pickCopy = (id: string): Gr92Copy =>
  Object.hasOwn(copyEn, id) ? copyEn[id] : {}

const gr92En: Gr92 = {
  ...gr92,
  source: {
    ...gr92.source,
    label: pickCopy('_meta').source ?? gr92.source.label,
  },
  lengthText: pickCopy('_meta').lengthText ?? gr92.lengthText,
  start: pickCopy('_meta').start ?? gr92.start,
  end: pickCopy('_meta').end ?? gr92.end,
  stages: gr92.stages.map((stage) => ({
    ...stage,
    route: pickCopy(`stage-${String(stage.number)}`).route ?? stage.route,
  })),
}

/** The trail with its prose in the page language; figures and place names are shared. */
export const getGr92 = (locale: Locale = DEFAULT_LOCALE): Gr92 =>
  locale === DEFAULT_LOCALE ? gr92 : gr92En

const beachNotes: Record<string, string> = trail.beaches

// Beaches the guide names as stage points, in trail order, each with the
// stage it is shown with: the one that starts at it or passes by it
const stageBeaches = [
  { code: '666', stage: 1 },
  { code: '570', stage: 3 },
  { code: '560', stage: 4 },
  { code: '582', stage: 6 },
  { code: '524', stage: 6 },
  { code: '639', stage: 7 },
]

/** Codes of the beaches the guide names as stage points, in trail order. */
export const gr92BeachCodes: string[] = stageBeaches.map(({ code }) => code)

/** Stage each listed beach is shown with. */
export const gr92BeachStage: Record<string, number> = Object.fromEntries(
  stageBeaches.map(({ code, stage }) => [code, stage]),
)

/** What the guide says of the trail at this beach, or undefined off the stage points. */
export const getGr92Note = (
  beachCode: string,
  locale: Locale = DEFAULT_LOCALE,
): string | undefined => {
  // Own-property lookup: the code comes from data
  const note = Object.hasOwn(beachNotes, beachCode)
    ? beachNotes[beachCode]
    : undefined
  return note === undefined || locale === DEFAULT_LOCALE
    ? note
    : (pickCopy(`beach-${beachCode}`).note ?? note)
}

const DECIMAL_SEPARATOR: Messages<string> = { es: ',', en: '.' }

/** "10,75 km": Spanish decimal comma, English point, no trailing zeros. */
export const formatStageKm = (
  km: number,
  locale: Locale = DEFAULT_LOCALE,
): string => `${String(km).replace('.', DECIMAL_SEPARATOR[locale])} km`

export type Gr92Point = {
  name: string
  /** Town or municipality the guide adds in parentheses */
  locality: string | undefined
}

/** The points a stage runs through, in order, from the guide's "A – B – C" wording. */
export const splitStageRoute = (route: string): Gr92Point[] =>
  route.split(' – ').map((point) => {
    const match = /^(.*?)\s*\(([^)]*)\)$/.exec(point)
    return match
      ? { name: match[1], locality: match[2] }
      : { name: point, locality: undefined }
  })

/** Municipalities the trail crosses, north to south, as the guide lists them. */
export const gr92Municipalities = [
  'San Pedro del Pinatar',
  'San Javier',
  'Los Alcázares',
  'La Unión',
  'Cartagena',
  'Mazarrón',
  'Lorca',
  'Águilas',
]
