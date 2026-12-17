import { findTranslationIssues, writeSourceHashes } from './translation-sources'

// Usage:
//   pnpm check:translations                  list missing or outdated English copy
//   pnpm check:translations --write-hashes   mark the current English copy as up to date
if (process.argv.includes('--write-hashes')) {
  writeSourceHashes()
  console.log('Source hashes written to data/translations/en/')
}

const issues = findTranslationIssues()
if (issues.length === 0) {
  console.log('English translations are complete and up to date.')
  process.exit(0)
}

for (const { file, id, problem } of issues) {
  console.error(`${file}: ${id} is ${problem}`)
}
console.error(
  `\n${issues.length} translation issue(s). Update data/translations/en/, then run with --write-hashes.`,
)
process.exit(1)
