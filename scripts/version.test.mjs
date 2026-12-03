import { describe, expect, it } from 'vitest'
import { changelogSection, classifyBump, parseVersion } from './version.mjs'

describe('parseVersion', () => {
  it('parses plain and v-prefixed versions', () => {
    expect(parseVersion('1.2.3')).toEqual([1, 2, 3])
    expect(parseVersion('v0.10.0')).toEqual([0, 10, 0])
    expect(parseVersion('1.2')).toBeUndefined()
  })
})

describe('classifyBump', () => {
  it.each([
    ['0.2.0', '1.0.0', 'major'],
    ['0.2.0', '0.3.0', 'minor'],
    ['0.2.0', '0.2.1', 'patch'],
    ['0.2.0', '0.2.0', 'none'],
    ['0.2.0', '0.4.0', 'invalid'],
    ['0.2.3', '0.3.1', 'invalid'],
    ['0.2.0', '0.1.0', 'invalid'],
    ['x', '0.1.0', 'invalid'],
  ])('%s -> %s is %s', (base, head, expected) => {
    expect(classifyBump(base, head)).toBe(expected)
  })
})

describe('changelogSection', () => {
  const changelog =
    '# Changelog\n\n## [v0.2.0] - d\n\n### Added\n\n- two\n\n## [v0.1.0] - d\n\n- one\n'

  it('returns the body of a version section', () => {
    expect(changelogSection(changelog, '0.2.0')).toBe('### Added\n\n- two')
    expect(changelogSection(changelog, '0.1.0')).toBe('- one')
  })

  it('returns undefined for a missing version', () => {
    expect(changelogSection(changelog, '9.9.9')).toBeUndefined()
  })
})
