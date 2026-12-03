import { describe, expect, it } from 'vitest'
import {
  addBullet,
  addItem,
  addLink,
  addPhrasing,
  addSection,
  moveBullet,
  moveItem,
  moveMasterSection,
  removeBullet,
  removeItem,
  removeLink,
  removePhrasing,
  removeSection,
  updateItem,
  updateLink,
  updatePhrasing,
  updateProfile,
  updateSection,
} from './masterEdits'
import { SAMPLE_MASTER } from './sampleMaster'
import type { MasterResume } from './types'

const master = (): MasterResume => structuredClone(SAMPLE_MASTER)
const section = (m: MasterResume, id: string) => m.sections.find((s) => s.id === id)
const item = (m: MasterResume, id: string) =>
  m.sections.flatMap((s) => s.items).find((i) => i.id === id)
const bullet = (m: MasterResume, id: string) =>
  m.sections.flatMap((s) => s.items.flatMap((i) => i.bullets)).find((b) => b.id === id)

describe('profile edits', () => {
  it('patches profile fields without mutating the input', () => {
    const before = master()
    const after = updateProfile(before, { name: 'Alexandra Morgan', headline: undefined })
    expect(after.profile.name).toBe('Alexandra Morgan')
    expect(after.profile.headline).toBeUndefined()
    expect(before.profile.name).toBe('Alex Morgan')
  })

  it('adds, edits and removes links', () => {
    let m = addLink(master(), 'link-new')
    m = updateLink(m, 'link-new', { label: 'Portfolio', url: 'https://alex.dev' })
    expect(m.profile.links.at(-1)).toEqual({
      id: 'link-new',
      label: 'Portfolio',
      url: 'https://alex.dev',
    })
    m = removeLink(m, 'link-new')
    expect(m.profile.links.map((l) => l.id)).not.toContain('link-new')
  })
})

describe('section edits', () => {
  it('adds a section with a default title for its type', () => {
    const m = addSection(master(), 'awards', 'sec-new')
    expect(m.sections.at(-1)).toEqual({ id: 'sec-new', type: 'awards', title: 'Awards', items: [] })
  })

  it('renames, retypes, moves and removes sections', () => {
    let m = updateSection(master(), 'sec-projects', { title: 'Side Projects', type: 'custom' })
    expect(section(m, 'sec-projects')).toMatchObject({ title: 'Side Projects', type: 'custom' })
    m = moveMasterSection(m, 'sec-skills', 0)
    expect(m.sections[0]?.id).toBe('sec-skills')
    m = removeSection(m, 'sec-projects')
    expect(section(m, 'sec-projects')).toBeUndefined()
  })
})

describe('item edits', () => {
  it('adds an empty entry to a section', () => {
    const m = addItem(master(), 'sec-experience', 'item-new')
    expect(section(m, 'sec-experience')?.items.at(-1)).toEqual({
      id: 'item-new',
      heading: '',
      bullets: [],
      tags: [],
    })
  })

  it('updates, moves and removes entries', () => {
    let m = updateItem(master(), 'item-contoso', { heading: 'Lead Analyst', dates: '2021 – 2023' })
    expect(item(m, 'item-contoso')).toMatchObject({ heading: 'Lead Analyst', dates: '2021 – 2023' })
    m = moveItem(m, 'item-contoso', 0)
    expect(section(m, 'sec-experience')?.items[0]?.id).toBe('item-contoso')
    m = removeItem(m, 'item-contoso')
    expect(item(m, 'item-contoso')).toBeUndefined()
  })
})

describe('bullet and wording edits', () => {
  it('adds a bullet with one neutral wording', () => {
    const m = addBullet(master(), 'item-degree', 'Thesis on pricing', {
      bulletId: 'b-new',
      phrasingId: 'p-new',
    })
    expect(bullet(m, 'b-new')).toEqual({
      id: 'b-new',
      phrasings: [{ id: 'p-new', text: 'Thesis on pricing', tone: 'neutral' }],
      tags: [],
    })
  })

  it('moves and removes bullets', () => {
    let m = moveBullet(master(), 'b-nw-diligence', 0)
    expect(item(m, 'item-northwind')?.bullets[0]?.id).toBe('b-nw-diligence')
    m = removeBullet(m, 'b-nw-diligence')
    expect(bullet(m, 'b-nw-diligence')).toBeUndefined()
  })

  it('adds an alternative wording seeded with the first wording', () => {
    const m = addPhrasing(master(), 'b-nw-dashboard', 'tech', 'p-tech')
    expect(bullet(m, 'b-nw-dashboard')?.phrasings.at(-1)).toEqual({
      id: 'p-tech',
      text: 'Designed a portfolio KPI dashboard adopted by 3 investment teams.',
      tone: 'tech',
    })
  })

  it('edits a wording text and tone', () => {
    const m = updatePhrasing(master(), 'b-degree', 'b-degree-p1', {
      text: 'GPA 3.9',
      tone: 'academic',
    })
    expect(bullet(m, 'b-degree')?.phrasings[0]).toMatchObject({ text: 'GPA 3.9', tone: 'academic' })
  })

  it('removes a wording but never the last one', () => {
    let m = removePhrasing(master(), 'b-co-pricing', 'b-co-pricing-p2')
    expect(bullet(m, 'b-co-pricing')?.phrasings).toHaveLength(1)
    m = removePhrasing(m, 'b-co-pricing', 'b-co-pricing-p1')
    expect(bullet(m, 'b-co-pricing')?.phrasings).toHaveLength(1)
  })
})
