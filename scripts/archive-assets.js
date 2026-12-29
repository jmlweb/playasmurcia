// Copies the hashed files of the current build to the R2 bucket that src/lib/asset-archive.ts reads.
// Run it before `wrangler deploy`, so both versions can serve every file while the deploy spreads.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const BUCKET = 'playasmurcia-assets'
const assetsDir = resolve('dist/client/assets')

const files = readdirSync(assetsDir).map((name) => ({
  key: `assets/${name}`,
  file: join(assetsDir, name),
}))
if (files.length === 0) throw new Error(`No files in ${assetsDir}`)

const listPath = join(mkdtempSync(join(tmpdir(), 'assets-')), 'files.json')
writeFileSync(listPath, JSON.stringify(files))

execFileSync(
  'pnpm',
  [
    'exec',
    'wrangler',
    'r2',
    'bulk',
    'put',
    BUCKET,
    '--remote',
    // Without it a terminal run asks to confirm, and declining still exits 0
    '--force',
    '--filename',
    listPath,
  ],
  { stdio: 'inherit' },
)
console.log(`Archived ${files.length} files in ${BUCKET}`)
