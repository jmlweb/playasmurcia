// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DbScopeError, getDb } from '@/db/client'

vi.mock('@tanstack/react-start/server', () => ({
  createServerEntry: <T>(entry: T) => entry,
  createStartHandler: () => async () => {
    getDb()
    return new Response('ok', { headers: { 'content-type': 'text/plain' } })
  },
  defaultStreamHandler: () => undefined,
}))

describe('Worker entry', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('runs the app inside a database scope', async () => {
    vi.stubEnv('DATABASE_URL', 'http://db.test')
    expect(() => getDb()).toThrow(DbScopeError)

    const { default: worker } = await import('./server')
    const response = await worker.fetch(
      new Request('https://www.playasmurcia.com/'),
      {},
      { waitUntil: () => undefined },
    )

    expect(response.status).toBe(200)
  })

  it.each([
    ['/en/playas/cala-cortina?x=1', '/en/beaches/cala-cortina?x=1'],
    ['/en/', '/en'],
  ])('redirects %s to the one English URL of the page', async (from, to) => {
    vi.stubEnv('DATABASE_URL', 'http://db.test')
    const { default: worker } = await import('./server')
    const response = await worker.fetch(
      new Request(`https://www.playasmurcia.com${from}`),
      {},
      { waitUntil: () => undefined },
    )

    expect(response.status).toBe(301)
    expect(response.headers.get('location')).toBe(
      `https://www.playasmurcia.com${to}`,
    )
  })

  it('serves a file of another deploy from the archive, not a page', async () => {
    const { default: worker } = await import('./server')
    const get = vi.fn(async () => ({
      body: new Response('body{}').body,
      httpEtag: '"abc"',
    }))
    const response = await worker.fetch(
      new Request('https://www.playasmurcia.com/assets/styles-old.css'),
      { ASSET_ARCHIVE: { get } },
      { waitUntil: () => undefined },
    )

    expect(get).toHaveBeenCalledWith('assets/styles-old.css')
    expect(await response.text()).toBe('body{}')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
  })

  it('does not redirect a canonical English URL', async () => {
    vi.stubEnv('DATABASE_URL', 'http://db.test')
    const { default: worker } = await import('./server')
    const response = await worker.fetch(
      new Request('https://www.playasmurcia.com/en/beaches/cala-cortina'),
      {},
      { waitUntil: () => undefined },
    )

    expect(response.status).toBe(200)
  })
})
