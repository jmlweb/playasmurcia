import { spawnSync } from 'node:child_process'
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

// validate-beaches.js is the only guard for editorial beach data and every push to main deploys (TSK-199)
const root = resolve(import.meta.dirname, '../..')
const VALIDATOR_COMMAND = 'node scripts/validate-beaches.js'

const ciSteps = () => {
  const workflow = readFileSync(
    resolve(root, '.github/workflows/ci.yml'),
    'utf-8',
  )
  const stepsBlock = workflow.slice(workflow.indexOf('    steps:\n'))
  return stepsBlock.split(/\n(?= {6}- )/).slice(1)
}

type EditableBeach = {
  code?: string
  municipality?: unknown
  sea?: unknown
  shoreBearing?: number
  description: string
  access?: string
  services?: unknown
  activities?: unknown
  tags?: unknown
}

const findStepIndex = (steps: readonly string[], marker: string) =>
  steps.findIndex((step) => step.includes(marker))

const runValidator = (cwd: string) =>
  spawnSync('node', [resolve(root, 'scripts/validate-beaches.js')], {
    cwd,
    encoding: 'utf-8',
  })

describe('CI beach data validation', () => {
  it('runs the validator unconditionally before the deploy step', () => {
    const steps = ciSteps()
    const validatorIndex = findStepIndex(steps, `run: ${VALIDATOR_COMMAND}`)
    const deployIndex = findStepIndex(steps, 'name: Deploy')

    expect(validatorIndex, 'validator step in ci.yml').toBeGreaterThanOrEqual(0)
    expect(deployIndex, 'deploy step in ci.yml').toBeGreaterThanOrEqual(0)
    expect(validatorIndex).toBeLessThan(deployIndex)
    expect(steps[validatorIndex]).not.toMatch(/\bif:|continue-on-error/)
  })

  describe('validator exit code', () => {
    let workDir: string | undefined

    afterEach(() => {
      if (workDir) rmSync(workDir, { recursive: true, force: true })
      workDir = undefined
    })

    const copyDataTo = () => {
      workDir = mkdtempSync(join(tmpdir(), 'validate-beaches-'))
      cpSync(resolve(root, 'data'), join(workDir, 'data'), { recursive: true })
      return workDir
    }

    it('passes on the committed data', () => {
      const result = runValidator(copyDataTo())

      expect(result.status, result.stdout).toBe(0)
    })

    it('fails on the invalid data reproduced in RPT-082', () => {
      const dir = copyDataTo()
      const beachesPath = join(dir, 'data/beaches.json')
      const beaches = JSON.parse(
        readFileSync(beachesPath, 'utf-8'),
      ) as EditableBeach[]
      const [missingBearing, unpairedBold, headingInAccess] = beaches
      delete missingBearing!.shoreBearing
      unpairedBold!.description = `${unpairedBold!.description} **sin cerrar`
      headingInAccess!.access = `${headingInAccess!.access ?? ''}\n\n# Heading`
      writeFileSync(beachesPath, `${JSON.stringify(beaches, null, 2)}\n`)

      const result = runValidator(dir)

      expect(result.status).toBe(1)
      expect(result.stdout).toContain('shoreBearing must be an integer')
      expect(result.stdout).toContain("unpaired '**' marker")
      expect(result.stdout).toContain("unsupported markdown ('* ' or '#')")
    })

    const writeBeaches = (
      dir: string,
      edit: (beaches: readonly EditableBeach[]) => EditableBeach[],
    ) => {
      const beachesPath = join(dir, 'data/beaches.json')
      const beaches = JSON.parse(
        readFileSync(beachesPath, 'utf-8'),
      ) as EditableBeach[]
      writeFileSync(beachesPath, `${JSON.stringify(edit(beaches), null, 2)}\n`)
    }

    // An unknown index is dropped by migrate-to-database.ts; a missing array crashes it after the tables are cleared
    it('fails on the bad relation indices reproduced in RPT-083', () => {
      const dir = copyDataTo()
      // JSON.stringify omits undefined, so the second beach loses its services array
      writeBeaches(dir, ([first, second, ...rest]) => [
        {
          ...first!,
          services: [...(first!.services as number[]), 99],
          tags: [...(first!.tags as number[]), 42],
          activities: [...(first!.activities as number[]), -1],
        },
        { ...second!, services: undefined },
        ...rest,
      ])

      const result = runValidator(dir)

      expect(result.status).toBe(1)
      expect(result.stdout).toContain("invalid services index '99'")
      expect(result.stdout).toContain("invalid tags index '42'")
      expect(result.stdout).toContain("invalid activities index '-1'")
      expect(result.stdout).toContain("'services' must be an array")
    })

    it('fails when a relation field is not an array of integer indices', () => {
      const dir = copyDataTo()
      writeBeaches(dir, ([first, second, third, ...rest]) => [
        { ...first!, activities: '1' },
        { ...second!, tags: null },
        { ...third!, services: [1.5, '2'] },
        ...rest,
      ])

      const result = runValidator(dir)

      expect(result.status).toBe(1)
      expect(result.stdout).toContain("'activities' must be an array")
      expect(result.stdout).toContain("'tags' must be an array")
      expect(result.stdout).toContain("invalid services index '1.5'")
      expect(result.stdout).toContain("invalid services index '2'")
    })

    // Beaches without a zone skip the zone-municipality check, so only the index check catches a string there
    it('fails when a municipality or sea is not an integer index', () => {
      const dir = copyDataTo()
      writeBeaches(dir, ([first, ...rest]) => [
        { ...first!, sea: 0.5 },
        ...rest.map((beach) =>
          beach.code === '528'
            ? { ...beach, municipality: String(beach.municipality) }
            : beach,
        ),
      ])

      const result = runValidator(dir)

      expect(result.status).toBe(1)
      expect(result.stdout).toContain("Beach 528: invalid municipality index '")
      expect(result.stdout).toContain("invalid sea index '0.5'")
    })
  })
})
