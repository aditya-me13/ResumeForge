import { describe, expect, it } from 'vitest'
import { resolveVariant } from './resolveVariant'
import { SAMPLE_MASTER } from './sampleMaster'
import { FIXED_NOW, bulletSel, cloneMaster, makeVariant, sectionSel } from './testing/fixtures'
import type { Bullet } from './types'
import { createVariantFromMaster, forkVariant, pickPhrasingId, syncVariant } from './variant'

const bullet = (phrasings: Bullet['phrasings']): Bullet => ({ id: 'b', phrasings, tags: [] })

describe('pickPhrasingId', () => {
  it('prefers an exact tone match, then neutral, then the first phrasing', () => {
    const b = bullet([
      { id: 'tech', text: 't', tone: 'tech' },
      { id: 'neutral', text: 'n', tone: 'neutral' },
      { id: 'finance', text: 'f', tone: 'finance' },
    ])
    expect(pickPhrasingId(b, 'finance')).toBe('finance')
    expect(pickPhrasingId(b, 'academic')).toBe('neutral')
    expect(pickPhrasingId(bullet([{ id: 'only', text: 'x', tone: 'tech' }]), 'finance')).toBe(
      'only',
    )
  })
})

describe('createVariantFromMaster', () => {
  it('includes all content with timestamps and the given id', () => {
    const v = createVariantFromMaster(SAMPLE_MASTER, {
      name: 'Tech',
      tone: 'tech',
      id: 'v1',
      now: FIXED_NOW,
    })
    expect(v).toMatchObject({
      id: 'v1',
      name: 'Tech',
      tone: 'tech',
      createdAt: FIXED_NOW.toISOString(),
      updatedAt: FIXED_NOW.toISOString(),
    })
    expect(v.sections).toHaveLength(SAMPLE_MASTER.sections.length)
    expect(v.sections.every((s) => s.included && s.items.every((i) => i.included))).toBe(true)
  })

  it('generates an id when none is given', () => {
    const v = createVariantFromMaster(SAMPLE_MASTER, { name: 'x', tone: 'neutral' })
    expect(v.id).toMatch(/\S+/)
  })
})

describe('forkVariant', () => {
  it('deep-copies selections under a new id and name', () => {
    const original = makeVariant('tech')
    const fork = forkVariant(original, { name: 'Tech: Backend', id: 'fork', now: FIXED_NOW })
    sectionSel(fork, 'sec-projects').included = false

    expect(fork).toMatchObject({ id: 'fork', name: 'Tech: Backend', tone: 'tech' })
    expect(sectionSel(original, 'sec-projects').included).toBe(true)
  })
})

describe('syncVariant', () => {
  it('drops selections for deleted master content', () => {
    const master = cloneMaster()
    master.sections = master.sections.filter((s) => s.id !== 'sec-projects')
    const synced = syncVariant(master, makeVariant())
    expect(synced.sections.map((s) => s.sectionId)).not.toContain('sec-projects')
    expect(resolveVariant(master, synced).diagnostics.missing).toEqual([])
  })

  it('appends new master content as excluded, preserving existing order and choices', () => {
    const v = makeVariant()
    v.sections.reverse()
    bulletSel(v, 'sec-education', 'item-degree', 'b-degree').overrideText = 'kept'

    const master = cloneMaster()
    master.sections.push({ id: 'sec-awards', type: 'awards', title: 'Awards', items: [] })
    master.sections[1]?.items[0]?.bullets.push({
      id: 'b-new',
      phrasings: [{ id: 'b-new-p1', text: 'New' }],
      tags: [],
    })

    const synced = syncVariant(master, v)
    expect(synced.sections.map((s) => s.sectionId)).toEqual([
      ...v.sections.map((s) => s.sectionId),
      'sec-awards',
    ])
    expect(sectionSel(synced, 'sec-awards').included).toBe(false)
    expect(bulletSel(synced, 'sec-experience', 'item-northwind', 'b-new').included).toBe(false)
    expect(bulletSel(synced, 'sec-education', 'item-degree', 'b-degree').overrideText).toBe('kept')
    expect(resolveVariant(master, synced).diagnostics).toEqual({ missing: [], unplaced: [] })
  })
})
