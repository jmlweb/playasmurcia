const ASSET_PATH = /^\/assets\/[^/]+$/
const FALLBACK_CONTENT_TYPE = 'application/octet-stream'

// Browsers refuse a stylesheet or module sent with the wrong type (`nosniff`)
const CONTENT_TYPES: Readonly<Record<string, string>> = {
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  json: 'application/json',
  png: 'image/png',
  svg: 'image/svg+xml',
  ttf: 'font/ttf',
  webp: 'image/webp',
  woff2: 'font/woff2',
}

// Minimal R2 types: the project does not ship workers-types
export type AssetArchive = {
  get: (
    key: string,
  ) => Promise<{ body: ReadableStream | null; httpEtag: string } | null>
}

export function isAssetRequest(request: Request): boolean {
  if (request.method !== 'GET' && request.method !== 'HEAD') return false
  return ASSET_PATH.test(new URL(request.url).pathname)
}

const contentTypeOf = (key: string): string =>
  CONTENT_TYPES[key.split('.').pop() ?? ''] ?? FALLBACK_CONTENT_TYPE

/**
 * Serves a hashed build file that this deploy does not have. While a deploy
 * spreads across Cloudflare, a page from one version can ask the other version
 * for its files, and an open tab can ask for files of an older deploy. CI
 * copies every build to the archive before deploying it.
 */
export async function serveArchivedAsset(
  request: Request,
  archive: AssetArchive | undefined,
): Promise<Response> {
  const key = new URL(request.url).pathname.slice(1)
  const file = await archive?.get(key)
  if (!file) {
    // Never cached: the file can reach the archive moments later
    return new Response('Not found', {
      status: 404,
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' },
    })
  }
  return new Response(file.body, {
    headers: {
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Type': contentTypeOf(key),
      ETag: file.httpEtag,
    },
  })
}
