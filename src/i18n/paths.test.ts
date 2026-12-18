import { describe, expect, it } from 'vitest'

import { allCollections } from '@/lib/collections'

import {
  canonicalPublicPath,
  delocalizePath,
  localizeHref,
  localizePath,
} from './paths'

const PAIRS: [internal: string, english: string][] = [
  ['/', '/en'],
  ['/explorar', '/en/explore'],
  ['/playas/cala-cortina', '/en/beaches/cala-cortina'],
  ['/municipios', '/en/municipalities'],
  ['/municipios/aguilas', '/en/municipalities/aguilas'],
  ['/colecciones', '/en/collections'],
  ['/colecciones/calas-escondidas', '/en/collections/hidden-coves'],
  ['/colecciones/mar-menor', '/en/collections/mar-menor'],
  ['/cuando-ir', '/en/when-to-go'],
  ['/donde-alojarse', '/en/where-to-stay'],
  ['/gr-92', '/en/gr-92'],
  ['/no-such-page', '/en/no-such-page'],
]

describe('localizePath', () => {
  it.each(PAIRS)('writes %s as %s in English', (internal, english) => {
    expect(localizePath(internal, 'en')).toBe(english)
  })

  it.each(PAIRS)('leaves %s unchanged in Spanish', (internal) => {
    expect(localizePath(internal, 'es')).toBe(internal)
  })

  it('translates only the collection slug, not other second segments', () => {
    expect(localizePath('/playas/snorkel', 'en')).toBe('/en/beaches/snorkel')
    expect(localizePath('/colecciones/snorkel', 'en')).toBe(
      '/en/collections/snorkelling',
    )
  })
})

describe('delocalizePath', () => {
  it.each(PAIRS)('reads %s back from %s', (internal, english) => {
    expect(delocalizePath(english)).toEqual({ locale: 'en', path: internal })
  })

  it.each(PAIRS)('reads %s as Spanish', (internal) => {
    expect(delocalizePath(internal)).toEqual({ locale: 'es', path: internal })
  })

  it('does not treat a longer first segment as the English prefix', () => {
    expect(delocalizePath('/english')).toEqual({
      locale: 'es',
      path: '/english',
    })
  })

  it('ignores Object.prototype member names in the URL', () => {
    expect(delocalizePath('/en/constructor/toString')).toEqual({
      locale: 'en',
      path: '/constructor/toString',
    })
  })
})

describe('collection slugs', () => {
  it('gives every collection a distinct English slug', () => {
    const slugs = allCollections.map((collection) => collection.en.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it.each(allCollections.map((collection) => collection.slug))(
    'round-trips %s',
    (slug) => {
      const internal = `/colecciones/${slug}`
      expect(delocalizePath(localizePath(internal, 'en')).path).toBe(internal)
    },
  )
})

describe('localizeHref', () => {
  it('keeps the query string and hash', () => {
    expect(localizeHref('/explorar?q=sol#buscar', 'en')).toBe(
      '/en/explore?q=sol#buscar',
    )
    expect(localizeHref('/explorar#buscar', 'es')).toBe('/explorar#buscar')
  })
})

describe('canonicalPublicPath', () => {
  it.each([
    ['/en/', '/en'],
    ['/en/playas/cala-cortina', '/en/beaches/cala-cortina'],
    ['/en/colecciones/calas-escondidas', '/en/collections/hidden-coves'],
    ['/en/collections/calas-escondidas', '/en/collections/hidden-coves'],
    ['/en/explorar', '/en/explore'],
    ['/en/explore/', '/en/explore'],
    ['/en/beaches/cala-cortina//', '/en/beaches/cala-cortina'],
    ['/en//beaches/cala-cortina', '/en/beaches/cala-cortina'],
    ['/en/beaches//cala-cortina/', '/en/beaches/cala-cortina'],
  ])('sends %s to %s', (requested, canonical) => {
    expect(canonicalPublicPath(requested)).toBe(canonical)
  })

  it.each([
    '/',
    '/en',
    '/explorar',
    '/playas/cala-cortina',
    '/en/beaches/cala-cortina',
    '/en/collections/hidden-coves',
    '/beaches/cala-cortina',
    '/_serverFn/abc',
  ])('leaves %s alone', (requested) => {
    expect(canonicalPublicPath(requested)).toBeNull()
  })
})
