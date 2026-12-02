import { describe, expect, it } from 'vitest'
import { findAttribution } from './attribution.mjs'

describe('findAttribution', () => {
  it.each([
    ['Co-Authored-By: Claude <x@example.com>'],
    ['co-authored-by: GitHub Copilot'],
    ['Generated with [Claude Code](https://example.com)'],
    ['written by ChatGPT'],
    ['\u{1F916} Generated with some tool'],
  ])('flags %s', (text) => {
    expect(findAttribution(text)).not.toHaveLength(0)
  })

  it.each([
    ['feat: add resume import'],
    ['Co-authored-by: Jane Doe <jane@example.com>'],
    ['Generated with Vite'],
  ])('allows %s', (text) => {
    expect(findAttribution(text)).toHaveLength(0)
  })

  it('reports the line number of each match', () => {
    const [finding] = findAttribution('fix: bug\n\nCo-Authored-By: Claude')
    expect(finding?.line).toBe(3)
  })
})
