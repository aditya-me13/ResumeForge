import { describe, expect, it } from 'vitest'
import { APP_VERSION, formatVersion } from './appInfo'

describe('formatVersion', () => {
  it('prefixes a bare semantic version with "v"', () => {
    expect(formatVersion('1.2.3')).toBe('v1.2.3')
  })

  it('leaves an already-prefixed version unchanged', () => {
    expect(formatVersion('v1.2.3')).toBe('v1.2.3')
  })
})

describe('APP_VERSION', () => {
  it('is a semantic version injected from package.json', () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/)
  })
})
