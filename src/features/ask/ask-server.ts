import { createServerFn } from '@tanstack/react-start'

import type { BeachCatalog } from '@/features/webmcp/resolve-search'

import { parseLocaleInput } from '@/features/webmcp/tool-input'

import { parseAskInput } from './ask-prompt'
import { visitorKey } from './visitor-key'

// Listed by the Workers AI docs as supporting JSON Mode
const ASK_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
// Bump when the prompt changes: cached answers were made by the old one
const ASK_CACHE_NAMESPACE = 'ask-v2'
const ASK_CACHE_TTL_SECONDS = 24 * 60 * 60
const ASK_MODEL_TIMEOUT_MS = 8000

/** Minimal shapes of the optional Worker bindings: the project ships no workers-types */
type AskBindings = {
  AI?: {
    run: (model: string, input: unknown) => Promise<{ response?: unknown }>
  }
  ASK_RATE_LIMITER?: RateLimiter
  ASK_GLOBAL_RATE_LIMITER?: RateLimiter
}
type RateLimiter = {
  limit: (options: { key: string }) => Promise<{ success: boolean }>
}

/** Only a non-empty object is worth a day in the cache: `{}` would pin a question to the rules */
function isUsableAnswer(answer: unknown): boolean {
  return (
    typeof answer === 'object' &&
    answer !== null &&
    !Array.isArray(answer) &&
    Object.keys(answer).length > 0
  )
}

async function loadBindings(): Promise<AskBindings> {
  try {
    const { env } = await import('cloudflare:workers')
    return env
  } catch {
    return {}
  }
}

async function loadCatalog(): Promise<BeachCatalog> {
  const {
    getAllMunicipalities,
    getAllSeas,
    getAllServices,
    getAllActivities,
    getAllTags,
  } = await import('@/lib/db-data/beach-queries')
  const [municipalities, seas, services, activities, tags] = await Promise.all([
    getAllMunicipalities(),
    getAllSeas(),
    getAllServices(),
    getAllActivities(),
    getAllTags(),
  ])
  return { municipalities, seas, services, activities, tags }
}

function parseModelResponse(response: unknown): unknown {
  if (typeof response !== 'string') return response ?? undefined
  try {
    return JSON.parse(response) as unknown
  } catch {
    return undefined
  }
}

async function withTimeout<TValue>(
  promise: Promise<TValue>,
  ms: number,
): Promise<TValue> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Ask model timed out'))
    }, ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    clearTimeout(timer)
  }
}

/** Builds the model call for this request, or nothing when it must not run */
async function createModelAsker(
  catalog: BeachCatalog,
): Promise<((question: string) => Promise<unknown>) | undefined> {
  const { AI, ASK_RATE_LIMITER, ASK_GLOBAL_RATE_LIMITER } = await loadBindings()
  if (!AI) return undefined

  const [
    { edgeCacheGet, edgeCacheSet },
    { normalizeText },
    prompt,
    { getRequestHeader },
  ] = await Promise.all([
    import('@/lib/edge-cache'),
    import('@/lib/beach-filters'),
    import('./ask-prompt'),
    import('@tanstack/react-start/server'),
  ])

  return async (question) => {
    const cacheKey = normalizeText(question)
    // Local dev skips the cache, or a prompt change would not show for a day
    const cached = import.meta.env.DEV
      ? undefined
      : await edgeCacheGet<{ answer: unknown }>(ASK_CACHE_NAMESPACE, cacheKey)
    if (cached) return cached.answer

    // Only uncached questions spend the limit: they are the ones that cost
    const visitor = visitorKey(getRequestHeader('cf-connecting-ip'))
    const limit = await ASK_RATE_LIMITER?.limit({ key: visitor })
    if (limit && !limit.success) return undefined
    // Many addresses at once still share this ceiling on model spend
    const globalLimit = await ASK_GLOBAL_RATE_LIMITER?.limit({ key: 'all' })
    if (globalLimit && !globalLimit.success) return undefined

    const result = await withTimeout(
      AI.run(ASK_MODEL, {
        messages: [
          { role: 'system', content: prompt.buildAskSystemPrompt(catalog) },
          { role: 'user', content: question },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: prompt.buildAskSchema(catalog),
        },
        max_tokens: 256,
        temperature: 0,
      }),
      ASK_MODEL_TIMEOUT_MS,
    )
    const answer = parseModelResponse(result.response)
    if (isUsableAnswer(answer) && !import.meta.env.DEV) {
      await edgeCacheSet(
        ASK_CACHE_NAMESPACE,
        cacheKey,
        { answer },
        ASK_CACHE_TTL_SECONDS,
      )
    }
    return answer
  }
}

/** Reads a free-text wish ("cala tranquila con perro") as explorer filters. */
export const askBeachesFn = createServerFn({ method: 'POST' })
  // The answer carries no text, only filters; the locale decides how a beach
  // name in the question is matched (see `filterBeaches`). The model answer
  // and its cache entry do not depend on it
  .validator((data: unknown) => ({
    ...parseAskInput(data),
    locale: parseLocaleInput(data),
  }))
  .handler(async ({ data }) => {
    // Nothing to read: answer before any database or model work
    if (!data.question) return { search: {}, source: 'rules' as const }

    const [{ getAllBeaches }, { answerQuestion }, catalog] = await Promise.all([
      import('@/lib/db-data/beach-queries'),
      import('./answer-question'),
      loadCatalog(),
    ])
    const [beaches, askModel] = await Promise.all([
      getAllBeaches(),
      createModelAsker(catalog),
    ])
    return answerQuestion(data.question, {
      catalog,
      beaches,
      askModel,
      locale: data.locale,
    })
  })
