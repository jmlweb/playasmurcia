import type { BeachCatalog } from '@/features/webmcp/resolve-search'
import type {
  SearchFlagKey,
  SearchToolInput,
} from '@/features/webmcp/tool-input'

import {
  ACTIVITY_NAMES_EN,
  SERVICE_NAMES_EN,
  TAG_NAMES_EN,
} from '@/i18n/messages/catalog'
import { isListedActivity } from '@/lib/activities'
import { normalizeText } from '@/lib/beach-filters'

/** A search request before the result limit is set */
export type AskInterpretation = Omit<SearchToolInput, 'limit'>

// Every table below lists the Spanish stems first and the English ones after
// them. The question may be in either language whatever the page language, so
// both sets always apply. An English stem must not be the start of a common
// Spanish word ("pet" would match "petanca", "dive" would match "divertida").

/** Word starts that mean a need, written without accents */
const FlagStems: Record<SearchFlagKey, readonly string[]> = {
  dogFriendly: [
    'perr',
    'mascota',
    'canina',
    'dog',
    'pets',
    'pet friendly',
    'pet-friendly',
  ],
  lifeguard: ['socorris', 'vigilad', 'vigilancia', 'lifeguard', 'life guard'],
  childSafe: [
    'nino',
    'nina',
    'peque',
    'bebe',
    'hijo',
    'hija',
    'child',
    'kid',
    'toddler',
    'baby',
    'babies',
  ],
  naturalShade: ['sombra', 'shade', 'shady'],
  // "nudist" and "naturist" start like the Spanish words
  nudist: ['nudis', 'naturis'],
}

/** Words that turn the wish after them into its opposite: "sin perros", "no dogs" */
const NegationWords = ['sin', 'no', 'ni', 'without', 'not', 'nor']

/**
 * Words that ask for less of what follows: "poco concurrida", "less crowded".
 * They only apply to crowds, where less of one filter is the other filter.
 */
const LowDegreeWords = ['poco', 'menos', 'nada', 'less', 'least']

/** Phrases that hold a negation word but negate nothing: "más o menos animada" */
const HedgePhrases = /\b(mas o menos|al menos|at least|por que no|why not) /g

/** Words allowed between a negation and its wish: "no muy concurrida", "not a busy beach" */
const NegationFillers = [
  'muy',
  'tan',
  'demasiado',
  'este',
  'sea',
  'un',
  'una',
  'very',
  'too',
  'so',
  'a',
  'an',
  'any',
]

/**
 * Extra word starts per tag id, for words the tag name itself does not cover.
 * The English catalog name is matched too, so only other wordings go here.
 */
const TagStems: Record<string, readonly string[]> = {
  calas: ['cala', 'cove'],
  familiar: ['familia', 'family', 'families'],
  'aguas-tranquilas': ['calm sea', 'no waves', 'without waves'],
  salvaje: [
    'virgen',
    'virgenes',
    'unspoilt',
    'unspoiled',
    'untouched',
    'undeveloped',
  ],
  aislada: [
    'apartada',
    'escondida',
    'solitaria',
    'secluded',
    'hidden',
    'isolated',
  ],
  'puesta-sol': ['atardecer', 'ocaso', 'dusk'],
  fotogenica: ['foto', 'photo'],
  accesible: [
    'silla de ruedas',
    'movilidad reducida',
    'wheelchair',
    'reduced mobility',
  ],
  rocosa: ['roca', 'rock'],
  acantilados: ['cliff'],
  urbana: ['town beach', 'city beach'],
  'paseo-maritimo': ['seafront', 'boardwalk'],
  'arena-fina': ['sandy', 'soft sand'],
  nudista: ['naturist'],
}

const ServiceStems: Record<string, readonly string[]> = {
  parking: ['car park'],
  showers: ['shower'],
  toilets: ['toilet', 'restroom'],
  umbrellas: ['parasol', 'umbrella', 'sunshade'],
  sunbeds: ['sunbed', 'sun lounger', 'lounger'],
  'wheelchair-ramp': ['ramp'],
}

const ActivityStems: Record<string, readonly string[]> = {
  diving: ['bucear', 'submarinis', 'diving', 'scuba'],
  paddleboard: ['paddle'],
  sailing: ['navegar', 'velero', 'sail'],
  volleyball: ['voley', 'voleibol', 'volleyball'],
  kitesurf: ['kite'],
}

const SeaStems: readonly (readonly [string, readonly string[]])[] = [
  ['Mar Menor', ['mar menor', 'lagoon']],
  [
    'Mar Mediterráneo',
    ['mediterraneo', 'mar mayor', 'mediterranean', 'open sea'],
  ],
]

const QuietStems = [
  'tranquil',
  'poca gente',
  'sin gente',
  'sin aglomeracion',
  'quiet',
  'peaceful',
  'few people',
  'uncrowded',
  'not crowded',
  'not busy',
  'no crowds',
  'without crowds',
]
const BusyStems = [
  'animada',
  'con ambiente',
  'concurrida',
  'lively',
  'busy',
  'crowded',
]
const EasyAccessStems = [
  'facil acceso',
  'acceso facil',
  'facil de llegar',
  'easy access',
  'easy to reach',
  'easy to get to',
]

const MAX_NAME_WORDS = 3

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** True when a word of `text` starts with `stem`; both are already normalized */
function hasStem(text: string, stem: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(stem)}`).test(text)
}

/** Matches a text that ends in one of `words`, with or without fillers after it */
const endsInNegation = (words: readonly string[]) =>
  new RegExp(
    `(^|[^a-z0-9])(${words.join('|')})( (${NegationFillers.join('|')}))* $`,
  )

const EndsInNegation = endsInNegation(NegationWords)
const EndsInNegationOrLowDegree = endsInNegation([
  ...NegationWords,
  ...LowDegreeWords,
])

/** What comes before each word of `text` that starts with `stem` */
const textsBeforeStem = (text: string, stem: string): string[] =>
  [
    ...text.matchAll(new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(stem)}`, 'g')),
  ].map((match) => text.slice(0, match.index + match[0].length - stem.length))

/** True when a stem appears at least once without a negation before it */
const asksForAny = (text: string, stems: readonly string[]) =>
  stems.some((stem) =>
    textsBeforeStem(text, stem).some((before) => !EndsInNegation.test(before)),
  )

/** True when a stem appears and every mention of it is negated or low degree */
const rejectsAny = (text: string, stems: readonly string[]) =>
  stems.some((stem) => {
    const mentions = textsBeforeStem(text, stem)
    return (
      mentions.length > 0 &&
      mentions.every((before) => EndsInNegationOrLowDegree.test(before))
    )
  })

function readOccupancy(text: string): AskInterpretation['occupancy'] {
  if (asksForAny(text, QuietStems) || rejectsAny(text, BusyStems)) return 'low'
  return asksForAny(text, BusyStems) ? 'high' : undefined
}

const hasAnyStem = (text: string, stems: readonly string[]) =>
  stems.some((stem) => hasStem(text, stem))

// Own-property lookup: ids come from data, and a plain index would resolve
// names such as `constructor` to Object.prototype members
const pick = <TValue>(
  map: Readonly<Record<string, TValue>>,
  key: string,
): TValue | undefined => (Object.hasOwn(map, key) ? map[key] : undefined)

/** Returns the Spanish catalog names: they are the keys the filters resolve */
function matchNamed(
  text: string,
  items: readonly { id?: string; name: string }[],
  extraStems: Record<string, readonly string[]>,
  englishNames: Readonly<Record<string, string>>,
): string[] | undefined {
  const stemsOf = (id: string) => {
    const english = pick(englishNames, id)
    return [
      ...(english ? [normalizeText(english)] : []),
      ...(pick(extraStems, id) ?? []),
    ]
  }
  const names = items
    .filter((item) =>
      asksForAny(text, [
        normalizeText(item.name),
        ...(item.id ? stemsOf(item.id) : []),
      ]),
    )
    .map((item) => item.name)
  return names.length > 0 ? names : undefined
}

/**
 * Reads a free-text wish with keyword rules only. It is the answer when the
 * language model is unavailable, over its rate limit or returns nothing usable,
 * so asking never fails. A short text with no known word becomes a name
 * search. A longer one, or one with a negation, is a sentence no beach name
 * contains, so it filters nothing.
 */
export function interpretLocally(
  question: string,
  catalog: BeachCatalog,
): AskInterpretation {
  const text = normalizeText(question)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(HedgePhrases, '')

  const municipality = catalog.municipalities.find((item) =>
    hasStem(text, normalizeText(item.name)),
  )?.name
  const sea = SeaStems.find(([, stems]) => hasAnyStem(text, stems))?.[0]
  const flags = Object.fromEntries(
    Object.entries(FlagStems)
      // "sin perros" asks for the opposite, which no filter can express
      .filter(([, stems]) => asksForAny(text, stems))
      .map(([key]) => [key, true as const]),
  ) as Partial<Record<SearchFlagKey, true>>

  const interpretation: AskInterpretation = {
    municipality,
    sea,
    services: matchNamed(
      text,
      catalog.services,
      ServiceStems,
      SERVICE_NAMES_EN,
    ),
    activities: matchNamed(
      text,
      catalog.activities.filter(isListedActivity),
      ActivityStems,
      ACTIVITY_NAMES_EN,
    ),
    tags: matchNamed(text, catalog.tags, TagStems, TAG_NAMES_EN),
    occupancy: readOccupancy(text),
    accessDifficulty: asksForAny(text, EasyAccessStems) ? 'easy' : undefined,
    ...flags,
  }

  const found = Object.fromEntries(
    Object.entries(interpretation).filter(
      ([, value]: [string, unknown]) => value !== undefined,
    ),
  ) as AskInterpretation
  if (Object.keys(found).length > 0) return found
  const words = text.split(' ')
  const canBeName =
    words.length <= MAX_NAME_WORDS &&
    !words.some((word) => NegationWords.includes(word))
  return canBeName ? { query: question.trim() } : {}
}
