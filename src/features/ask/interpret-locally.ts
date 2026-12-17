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

/** Words that turn the need after them into its opposite: "sin perros", "no dogs" */
const NegationWords = ['sin', 'without', 'no']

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
      hasAnyStem(text, [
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
 * search; a longer one is a sentence no beach name contains, so it filters
 * nothing.
 */
export function interpretLocally(
  question: string,
  catalog: BeachCatalog,
): AskInterpretation {
  const text = normalizeText(question).replace(/\s+/g, ' ').trim()

  const municipality = catalog.municipalities.find((item) =>
    hasStem(text, normalizeText(item.name)),
  )?.name
  const sea = SeaStems.find(([, stems]) => hasAnyStem(text, stems))?.[0]
  const flags = Object.fromEntries(
    Object.entries(FlagStems)
      // "sin perros" asks for the opposite, which no filter can express
      .filter(([, stems]) =>
        stems.some(
          (stem) =>
            hasStem(text, stem) &&
            !NegationWords.some((word) => hasStem(text, `${word} ${stem}`)),
        ),
      )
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
    occupancy: hasAnyStem(text, QuietStems)
      ? 'low'
      : hasAnyStem(text, BusyStems)
        ? 'high'
        : undefined,
    accessDifficulty: hasAnyStem(text, EasyAccessStems) ? 'easy' : undefined,
    ...flags,
  }

  const found = Object.fromEntries(
    Object.entries(interpretation).filter(
      ([, value]: [string, unknown]) => value !== undefined,
    ),
  ) as AskInterpretation
  if (Object.keys(found).length > 0) return found
  return text.split(' ').length <= MAX_NAME_WORDS
    ? { query: question.trim() }
    : {}
}
