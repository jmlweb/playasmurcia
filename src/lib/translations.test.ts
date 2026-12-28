// @vitest-environment node
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

import { findTranslationIssues } from '../../scripts/translation-sources'

const root = resolve(import.meta.dirname, '../..')
const readJson = <T>(path: string): T =>
  JSON.parse(readFileSync(resolve(root, path), 'utf-8')) as T

const count = (text: string, pattern: RegExp): number =>
  text.match(pattern)?.length ?? 0

describe('English translations', () => {
  // A Spanish edit must come with its English update: fix the copy in
  // data/translations/en/, then run `pnpm check:translations --write-hashes`
  it('cover every record and match the current Spanish source', () => {
    expect(findTranslationIssues()).toEqual([])
  })

  it('keep the markdown structure of each beach text', () => {
    const beaches =
      readJson<{ code: string; description: string; access: string }[]>(
        'data/beaches.json',
      )
    const english = readJson<
      Record<string, { description: string; access: string }>
    >('data/translations/en/beaches.json')

    const mismatches = beaches.flatMap((beach) =>
      (['description', 'access'] as const)
        .filter((field) =>
          [/\*\*/g, /\n\n/g, /\n- /g, /\]\(/g].some(
            (marker) =>
              count(beach[field], marker) !==
              count(english[beach.code]![field], marker),
          ),
        )
        .map((field) => `${beach.code}.${field}`),
    )
    expect(mismatches).toEqual([])
  })
})
