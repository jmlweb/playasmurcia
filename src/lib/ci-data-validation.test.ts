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
  shoreBearing?: number
  description: string
  access?: string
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
      delete missingBearing.shoreBearing
      unpairedBold.description = `${unpairedBold.description} **sin cerrar`
      headingInAccess.access = `${headingInAccess.access ?? ''}\n\n# Heading`
      writeFileSync(beachesPath, `${JSON.stringify(beaches, null, 2)}\n`)

      const result = runValidator(dir)

      expect(result.status).toBe(1)
      expect(result.stdout).toContain('shoreBearing must be an integer')
      expect(result.stdout).toContain("unpaired '**' marker")
      expect(result.stdout).toContain("unsupported markdown ('* ' or '#')")
    })
  })
})
