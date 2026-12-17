import type { BeachCatalog } from '@/features/webmcp/resolve-search'
import type { Locale } from '@/i18n/locale'
import type { BeachSearchParams } from '@/lib/beach-filters'
import type { Beach } from '@/types/beach'

import { buildSearchParams } from '@/features/webmcp/resolve-search'
import { parseSearchInput } from '@/features/webmcp/tool-input'
import { applyFiltersAndSort } from '@/lib/beach-filters'

import type { AskInterpretation } from './interpret-locally'

import { interpretLocally } from './interpret-locally'

export type AskAnswer = {
  /** Explorer filters the question was read as */
  search: BeachSearchParams
  total: number
  /** `model` when the language model read the question, `rules` for the keyword fallback */
  source: 'model' | 'rules'
}

type AnswerDeps = {
  catalog: BeachCatalog
  beaches: Beach[]
  /** Resolves to the model's raw answer, or undefined when it cannot be asked */
  askModel?: (question: string) => Promise<unknown>
  /** Page language, for how a beach name in the question is matched; Spanish when absent */
  locale?: Locale
}

function resolve(
  interpretation: unknown,
  { catalog, beaches, locale }: AnswerDeps,
): { search: BeachSearchParams; total: number } {
  // Model output is untrusted: the same coercion as agent input applies
  const { params } = buildSearchParams(
    parseSearchInput(interpretation),
    catalog,
  )
  const count = (search: BeachSearchParams) =>
    applyFiltersAndSort(
      beaches,
      search,
      undefined,
      undefined,
      undefined,
      locale,
    ).length
  const total = count(params)
  if (total > 0 || !params.q) return { search: params, total }

  // A name filter that matches nothing hides every other filter's results
  const { q: _q, ...withoutName } = params
  const hasOtherFilter = Object.keys(withoutName).length > 0
  return hasOtherFilter
    ? { search: withoutName, total: count(withoutName) }
    : { search: params, total }
}

async function askModelSafely(
  question: string,
  askModel: AnswerDeps['askModel'],
): Promise<unknown> {
  try {
    return await askModel?.(question)
  } catch (error) {
    // The rules answer instead, so without this line an outage would go unseen
    console.error('Ask model failed', error)
    return undefined
  }
}

const isEmpty = (search: BeachSearchParams) => Object.keys(search).length === 0

/**
 * Reads a free-text wish as explorer filters. The model goes first; the
 * keyword rules answer when it is missing, fails, or finds nothing to filter by.
 */
export async function answerQuestion(
  question: string,
  deps: AnswerDeps,
): Promise<AskAnswer> {
  const fromModel = await askModelSafely(question, deps.askModel)
  if (fromModel !== undefined) {
    const resolved = resolve(fromModel, deps)
    if (!isEmpty(resolved.search) && resolved.total > 0) {
      return { ...resolved, source: 'model' }
    }
  }

  const local: AskInterpretation = interpretLocally(question, deps.catalog)
  return { ...resolve(local, deps), source: 'rules' }
}
