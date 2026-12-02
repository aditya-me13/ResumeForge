import { describe, expect, it } from 'vitest'
import { SAMPLE_MASTER } from './sampleMaster'

describe('SAMPLE_MASTER', () => {
  const allIds = SAMPLE_MASTER.sections.flatMap((s) => [
    s.id,
    ...s.items.flatMap((i) => [
      i.id,
      ...i.bullets.flatMap((b) => [b.id, ...b.phrasings.map((p) => p.id)]),
    ]),
  ])

  it('uses unique ids across sections, items, bullets and phrasings', () => {
    expect(new Set(allIds).size).toBe(allIds.length)
  })

  it('gives every bullet at least one phrasing', () => {
    const bullets = SAMPLE_MASTER.sections.flatMap((s) => s.items.flatMap((i) => i.bullets))
    expect(bullets.every((b) => b.phrasings.length > 0)).toBe(true)
  })
})
