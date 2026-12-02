import { describe, expect, it } from 'vitest'
import { createId, err, ok } from '.'

describe('createId', () => {
  it('returns unique non-empty ids', () => {
    const ids = new Set(Array.from({ length: 100 }, () => createId()))
    expect(ids.size).toBe(100)
  })
})

describe('Result helpers', () => {
  it('wraps values and errors', () => {
    expect(ok(1)).toEqual({ ok: true, value: 1 })
    expect(err('nope')).toEqual({ ok: false, error: 'nope' })
  })
})
