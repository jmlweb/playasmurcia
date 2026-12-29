// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'

import { isAssetRequest, serveArchivedAsset } from './asset-archive'

const BASE = 'https://www.playasmurcia.com'

const bucketWith = (files: Record<string, string>) => ({
  get: vi.fn(async (key: string) =>
    key in files
      ? { body: new Response(files[key]).body, httpEtag: '"abc"' }
      : null,
  ),
})

describe('isAssetRequest', () => {
  it.each([
    ['/assets/styles-Be2CD_4h.css', true],
    ['/assets/', false],
    ['/municipios', false],
    ['/en/assets/styles.css', false],
  ])('answers %s with %s', (path, expected) => {
    expect(isAssetRequest(new Request(BASE + path))).toBe(expected)
  })

  it('ignores requests that are not reads', () => {
    expect(
      isAssetRequest(new Request(`${BASE}/assets/a.js`, { method: 'POST' })),
    ).toBe(false)
  })
})

describe('serveArchivedAsset', () => {
  it.each([
    ['styles-old.css', 'text/css; charset=utf-8'],
    ['index-old.js', 'text/javascript; charset=utf-8'],
    ['inter-old.woff2', 'font/woff2'],
    ['inter-old.ttf', 'font/ttf'],
  ])('serves %s from the archive as %s', async (name, contentType) => {
    const bucket = bucketWith({ [`assets/${name}`]: 'content' })
    const response = await serveArchivedAsset(
      new Request(`${BASE}/assets/${name}`),
      bucket,
    )

    expect(response.status).toBe(200)
    expect(await response.text()).toBe('content')
    expect(response.headers.get('content-type')).toBe(contentType)
    expect(response.headers.get('cache-control')).toContain('immutable')
  })

  it.each([
    ['the file was never archived', bucketWith({})],
    ['there is no bucket', undefined],
  ])('returns an uncached plain 404 when %s', async (_reason, bucket) => {
    const response = await serveArchivedAsset(
      new Request(`${BASE}/assets/gone.css`),
      bucket,
    )

    expect(response.status).toBe(404)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('content-type')).toContain('text/plain')
  })
})
