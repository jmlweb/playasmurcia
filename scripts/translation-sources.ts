import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * English copy lives in `data/translations/en/<name>.json`, one entry per
 * source record: `{ [id]: { sourceHash, ...translated fields } }`.
 * `sourceHash` is the hash of the Spanish text the entry was translated from,
 * so an edit to the Spanish makes the entry detectably outdated.
 */
const root = resolve(import.meta.dirname, '..')
const HASH_LENGTH = 12

type SourceTexts = Record<string, readonly string[]>

type TranslationFile = {
  /** File name under `data/translations/en/` */
  name: string
  /** Spanish source texts per record id, in a fixed field order */
  sources: () => SourceTexts
}

type TranslationEntry = { sourceHash?: string } & Record<string, unknown>

export type TranslationIssue = {
  file: string
  id: string
  problem: 'missing' | 'outdated' | 'orphan'
}

const readJson = <T>(path: string): T =>
  JSON.parse(readFileSync(resolve(root, path), 'utf-8')) as T

export const hashSource = (texts: readonly string[]): string =>
  createHash('sha256')
    .update(JSON.stringify(texts))
    .digest('hex')
    .slice(0, HASH_LENGTH)

type BeachSource = { code: string; description: string; access: string }

export const TRANSLATION_FILES: readonly TranslationFile[] = [
  {
    name: 'beaches.json',
    sources: () =>
      Object.fromEntries(
        readJson<BeachSource[]>('data/beaches.json').map((beach) => [
          beach.code,
          [beach.description, beach.access],
        ]),
      ),
  },
  {
    name: 'stay-bases.json',
    sources: () =>
      Object.fromEntries(
        readJson<{
          bases: { id: string; name: string; summary: string }[]
        }>('data/stay-bases.json').bases.map((base) => [
          base.id,
          [base.name, base.summary],
        ]),
      ),
  },
  {
    name: 'gr92.json',
    sources: () => {
      const trail = readJson<{
        source: string
        lengthText: string
        start: string
        end: string
        stages: { number: number; route: string }[]
        beaches: Record<string, string>
      }>('data/gr92.json')
      return {
        _meta: [trail.source, trail.lengthText, trail.start, trail.end],
        ...Object.fromEntries(
          trail.stages.map((stage) => [
            `stage-${String(stage.number)}`,
            [stage.route],
          ]),
        ),
        ...Object.fromEntries(
          Object.entries(trail.beaches).map(([code, note]) => [
            `beach-${code}`,
            [note],
          ]),
        ),
      }
    },
  },
  {
    name: 'municipality-facts.json',
    sources: () => {
      const facts = readJson<{
        population: { source: string }
        appraisedValue: { source: string }
        income: { source: string; note: string }
        touristHousing: { source: string; releaseFrequency: string }
        summerHealth: {
          source: string
          values: Record<string, { name: string; detail: string }[]>
        }
        fiestas: { source: string }
      }>('data/municipality-facts.json')
      return {
        // Source lines and notes; reference periods are formatted in code
        _meta: [
          facts.population.source,
          facts.appraisedValue.source,
          facts.income.source,
          facts.income.note,
          facts.touristHousing.source,
          facts.touristHousing.releaseFrequency,
          facts.summerHealth.source,
          facts.fiestas.source,
        ],
        // Same id as `summerHealthTranslationId` in src/lib/municipality-facts.ts
        ...Object.fromEntries(
          Object.entries(facts.summerHealth.values).flatMap(
            ([ineCode, points]) =>
              points.map(({ name, detail }) => [
                `summerHealth/${ineCode}/${name}`,
                [name, detail],
              ]),
          ),
        ),
      }
    },
  },
  {
    name: 'mar-menor-report.json',
    sources: () => {
      const report = readJson<{
        publisher: string
        period: string
        conclusion: string
      }>('data/mar-menor-report.json')
      // `title` is the document's own title and stays in Spanish
      return { _meta: [report.publisher, report.period, report.conclusion] }
    },
  },
]

const translationPath = (name: string) => `data/translations/en/${name}`

/** Records without English copy, with outdated copy, or English copy without a record. */
export function findTranslationIssues(): TranslationIssue[] {
  return TRANSLATION_FILES.flatMap(({ name, sources }) => {
    const entries = readJson<Record<string, TranslationEntry>>(
      translationPath(name),
    )
    const texts = sources()
    const fromSources = Object.entries(texts).flatMap(
      ([id, sourceTexts]): TranslationIssue[] => {
        if (!Object.hasOwn(entries, id)) {
          return [{ file: name, id, problem: 'missing' }]
        }
        return entries[id].sourceHash === hashSource(sourceTexts)
          ? []
          : [{ file: name, id, problem: 'outdated' }]
      },
    )
    const orphans = Object.keys(entries)
      .filter((id) => !Object.hasOwn(texts, id))
      .map((id): TranslationIssue => ({ file: name, id, problem: 'orphan' }))
    return [...fromSources, ...orphans]
  })
}

/**
 * Stamps every entry with the hash of the current Spanish source. Run it only
 * after the English copy has been brought up to date: it is what marks an
 * entry as current.
 */
export function writeSourceHashes(): void {
  for (const { name, sources } of TRANSLATION_FILES) {
    const entries = readJson<Record<string, TranslationEntry>>(
      translationPath(name),
    )
    const texts = sources()
    const stamped = Object.fromEntries(
      Object.entries(entries).map(([id, entry]) => [
        id,
        Object.hasOwn(texts, id)
          ? { ...entry, sourceHash: hashSource(texts[id]) }
          : entry,
      ]),
    )
    writeFileSync(
      resolve(root, translationPath(name)),
      `${JSON.stringify(stamped, null, 2)}\n`,
      'utf-8',
    )
  }
}
