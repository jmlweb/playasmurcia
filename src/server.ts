import {
  createServerEntry,
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server'

import type { AssetArchive } from '@/lib/asset-archive'
import type { CacheVariant } from '@/lib/html-cache'

import { runWithDbScope } from '@/db/request-scope'
import { canonicalPublicPath } from '@/i18n/paths'
import { isAssetRequest, serveArchivedAsset } from '@/lib/asset-archive'
import { withBeachConditions } from '@/lib/beach-conditions-markdown'
import { isCacheableRequest, withHtmlCache } from '@/lib/html-cache'
import {
  asHtmlRequest,
  prefersMarkdown,
  toMarkdownResponse,
  withAcceptVary,
  withDiscoveryLinks,
} from '@/lib/markdown-negotiation'
import { withSecurityHeaders } from '@/lib/security-headers'

// Minimal Cloudflare Worker types: the project does not ship workers-types
type WorkerEnv = {
  ASSET_ARCHIVE?: AssetArchive
  CF_VERSION_METADATA?: { id: string }
}
type WorkerContext = {
  waitUntil: (promise: Promise<unknown>) => void
}

const handler = createStartHandler(defaultStreamHandler)

const startEntry = createServerEntry({
  fetch: async (request, options) =>
    withSecurityHeaders(
      withAcceptVary(await handler(request, options)),
      request.url,
    ),
})

// Local dev runs in workerd too (Cache API available), but caching HTML there
// would hide code changes for the whole TTL
const isHtmlCacheEnabled = (): boolean =>
  !import.meta.env.DEV && typeof caches !== 'undefined'

const PERMANENT_REDIRECT = 301

/**
 * An English page has one URL. Other spellings that would render the same
 * page (`/en/`, `/en/playas/x`) redirect to it, so they are never indexed or
 * cached as duplicates.
 */
const redirectToCanonicalPath = (request: Request): Response | null => {
  if (!isCacheableRequest(request)) return null
  const url = new URL(request.url)
  const canonicalPath = canonicalPublicPath(url.pathname)
  if (canonicalPath === null) return null
  url.pathname = canonicalPath
  return new Response(null, {
    status: PERMANENT_REDIRECT,
    headers: { Location: url.toString() },
  })
}

const handleRequest = async (
  request: Request,
  env: WorkerEnv,
  ctx: WorkerContext,
) => {
  // Files of this deploy never reach the Worker, so this one is from another
  if (isAssetRequest(request)) {
    return withSecurityHeaders(
      await serveArchivedAsset(request, env.ASSET_ARCHIVE),
      request.url,
    )
  }

  const redirect = redirectToCanonicalPath(request)
  if (redirect) return redirect

  // Agents sending `Accept: text/markdown` get the same page as markdown;
  // it is converted from the (cached) HTML render and cached separately
  const isMarkdownRequest =
    isCacheableRequest(request) &&
    prefersMarkdown(request.headers.get('accept'))
  const htmlRequest = isMarkdownRequest ? asHtmlRequest(request) : request

  const cached = async (
    cacheRequest: Request,
    variant: CacheVariant,
    render: () => Promise<Response>,
  ) => {
    if (!isHtmlCacheEnabled()) return render()
    return withHtmlCache(
      cacheRequest,
      {
        versionId: env.CF_VERSION_METADATA?.id ?? 'unversioned',
        waitUntil: (promise) => {
          ctx.waitUntil(promise)
        },
        cache: caches.default,
        variant,
      },
      render,
    )
  }

  const renderHtml = async () =>
    cached(htmlRequest, 'html', async () =>
      startEntry.fetch(htmlRequest, env as never),
    )
  if (!isMarkdownRequest) {
    return withDiscoveryLinks(await renderHtml(), request.url)
  }
  return cached(request, 'markdown', async () =>
    withBeachConditions(
      await toMarkdownResponse(await renderHtml(), request.url),
      request.url,
    ),
  )
}

// Static assets bypass this entry (served by the assets binding), so only
// SSR and server-function responses get the headers here.
// Default export is required by the Start server-entry contract.
// oxlint-disable-next-line import/no-default-export
export default {
  fetch: async (request: Request, env: WorkerEnv, ctx: WorkerContext) =>
    runWithDbScope(() => handleRequest(request, env, ctx)),
}
