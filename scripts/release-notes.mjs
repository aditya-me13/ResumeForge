#!/usr/bin/env node
// Prints the CHANGELOG section for a version (used as GitHub release notes).
// Usage: node scripts/release-notes.mjs <version>
import { readFileSync } from 'node:fs'
import { changelogSection } from './version.mjs'

const version = process.argv[2]
const notes = version && changelogSection(readFileSync('CHANGELOG.md', 'utf-8'), version)
if (!notes) {
  console.error(`No CHANGELOG.md section for v${version}`)
  process.exit(1)
}
process.stdout.write(`${notes}\n`)
