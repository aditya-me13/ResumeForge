#!/usr/bin/env node
// PR check: the version must go up by exactly one level (A, B or C) with a CHANGELOG entry.
// Usage: node scripts/check-version-bump.mjs <base-ref>
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { changelogSection, classifyBump } from './version.mjs'

const baseRef = process.argv[2]
if (!baseRef) {
  console.error('Usage: check-version-bump.mjs <base-ref>')
  process.exit(2)
}

const baseVersion = JSON.parse(
  execFileSync('git', ['show', `${baseRef}:package.json`], { encoding: 'utf-8' }),
).version
const headVersion = JSON.parse(readFileSync('package.json', 'utf-8')).version
const bump = classifyBump(baseVersion, headVersion)

const fail = (message) => {
  console.error(`::error::${message}`)
  process.exit(1)
}

if (bump === 'none') {
  fail(`Version not bumped (still ${headVersion}). Bump A (major), B (feature) or C (fix).`)
}
if (bump === 'invalid') {
  fail(`Version ${baseVersion} -> ${headVersion} is not a single-step A.B.C bump.`)
}
if (!changelogSection(readFileSync('CHANGELOG.md', 'utf-8'), headVersion)) {
  fail(`CHANGELOG.md has no "## [v${headVersion}]" section.`)
}
console.warn(`Version bump OK: ${baseVersion} -> ${headVersion} (${bump}).`)
