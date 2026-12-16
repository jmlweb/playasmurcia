import type { BeachCatalog } from '@/features/webmcp/resolve-search'
import type {
  SearchFlagKey,
  SearchToolInput,
} from '@/features/webmcp/tool-input'

import { isListedActivity } from '@/lib/activities'
import { normalizeText } from '@/lib/beach-filters'

/** A search request before the result limit is set */
export type AskInterpretation = Omit<SearchToolInput, 'limit'>

/** Word starts that mean a need, written without accents */
const FlagStems: Record<SearchFlagKey, readonly string[]> = {
  dogFriendly: ['perr', 'mascota', 'canina'],
  lifeguard: ['socorris', 'vigilad', 'vigilancia'],
  childSafe: ['nino', 'nina', 'peque', 'bebe', 'hijo', 'hija'],
  naturalShade: ['sombra'],
  nudist: ['nudis', 'naturis'],
}

/** Extra word starts per tag id, for words the tag name itself does not cover */
const TagStems: Record<string, readonly string[]> = {
  calas: ['cala'],
  familiar: ['familia'],
  salvaje: ['virgen', 'virgenes'],
  aislada: ['apartada', 'escondida', 'solitaria'],
  'puesta-sol': ['atardecer', 'ocaso'],
  fotogenica: ['foto'],
  accesible: ['silla de ruedas', 'movilidad reducida'],
  rocosa: ['roca'],
}

const ActivityStems: Record<string, readonly string[]> = {
  diving: ['bucear', 'submarinis'],
  paddleboard: ['paddle'],
  sailing: ['navegar', 'velero'],
  volleyball: ['voley', 'voleibol'],
}

const SeaStems: readonly (readonly [string, readonly string[]])[] = [
  ['Mar Menor', ['mar menor']],
  ['Mar Mediterráneo', ['mediterraneo', 'mar mayor']],
]

const QuietStems = ['tranquil', 'poca gente', 'sin gente', 'sin aglomeracion']
const BusyStems = ['animada', 'con ambiente', 'concurrida']
const EasyAccessStems = ['facil acceso', 'acceso facil', 'facil de llegar']

const MAX_NAME_WORDS = 3

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** True when a word of `text` starts with `stem`; both are already normalized */
function hasStem(text: string, stem: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(stem)}`).test(text)
}

const hasAnyStem = (text: string, stems: readonly string[]) =>
  stems.some((stem) => hasStem(text, stem))

function matchNamed(
  text: string,
  items: readonly { id?: string; name: string }[],
  extraStems: Record<string, readonly string[]>,
): string[] | undefined {
  const names = items
    .filter((item) =>
      hasAnyStem(text, [
        normalizeText(item.name),
        ...(item.id ? (extraStems[item.id] ?? []) : []),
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
          (stem) => hasStem(text, stem) && !hasStem(text, `sin ${stem}`),
        ),
      )
      .map(([key]) => [key, true as const]),
  ) as Partial<Record<SearchFlagKey, true>>

  const interpretation: AskInterpretation = {
    municipality,
    sea,
    services: matchNamed(text, catalog.services, {}),
    activities: matchNamed(
      text,
      catalog.activities.filter(isListedActivity),
      ActivityStems,
    ),
    tags: matchNamed(text, catalog.tags, TagStems),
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
