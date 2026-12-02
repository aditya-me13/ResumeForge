#!/usr/bin/env node
// Fails when AI attribution appears in tracked files or in commit messages.
// Usage:
//   node scripts/check-attribution.mjs                    # scan tracked files
//   node scripts/check-attribution.mjs --commits A..B     # also scan commit messages in a range
//   node scripts/check-attribution.mjs --message-file F   # scan a single commit message file
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { findAttribution } from './attribution.mjs'

// The detector's own source and tests necessarily contain the patterns.
const SELF_FILES = new Set(['scripts/attribution.mjs', 'scripts/attribution.test.mjs'])
const BINARY_EXT = /\.(png|jpe?g|gif|webp|ico|pdf|docx|pptx|woff2?|ttf|otf|zip)$/i

const git = (...args) => execFileSync('git', args, { encoding: 'utf-8' })

function scanFiles() {
  const problems = []
  const files = git('ls-files').split('\n').filter(Boolean)
  for (const file of files) {
    if (SELF_FILES.has(file) || BINARY_EXT.test(file)) continue
    let content
    try {
      content = readFileSync(file, 'utf-8')
    } catch {
      continue // deleted in the working tree
    }
    for (const f of findAttribution(content)) problems.push(`${file}:${f.line}  ${f.excerpt}`)
  }
  return problems
}

function scanCommits(range) {
  const problems = []
  const shas = git('rev-list', range).split('\n').filter(Boolean)
  for (const sha of shas) {
    const message = git('log', '-1', '--format=%B', sha)
    for (const f of findAttribution(message))
      problems.push(`commit ${sha.slice(0, 7)}  ${f.excerpt}`)
  }
  return problems
}

function scanMessageFile(path) {
  return findAttribution(readFileSync(path, 'utf-8')).map((f) => `commit message  ${f.excerpt}`)
}

const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(name)
  return i === -1 ? undefined : args[i + 1]
}

const messageFile = flag('--message-file')
const range = flag('--commits')
const problems = messageFile
  ? scanMessageFile(messageFile)
  : [...scanFiles(), ...(range ? scanCommits(range) : [])]

if (problems.length > 0) {
  console.error('AI attribution is not allowed in this repository:\n')
  for (const p of problems) console.error(`  ${p}`)
  process.exit(1)
}
console.warn('check-attribution: no AI attribution found.')
