import { describe, expect, it } from 'vitest'
import { resolveVariant } from './resolveVariant'
import { SAMPLE_MASTER } from './sampleMaster'
import { bulletSel, cloneMaster, itemSel, makeVariant, sectionSel } from './testing/fixtures'

const texts = (master = SAMPLE_MASTER, variant = makeVariant()) =>
  resolveVariant(master, variant).resume.sections.flatMap((s) =>
    s.items.flatMap((i) => i.bullets.map((b) => b.text)),
  )

describe('resolveVariant', () => {
  it('includes every section in master order for a fresh variant', () => {
    const { resume, diagnostics } = resolveVariant(SAMPLE_MASTER, makeVariant())
    expect(resume.sections.map((s) => s.id)).toEqual(SAMPLE_MASTER.sections.map((s) => s.id))
    expect(diagnostics).toEqual({ missing: [], unplaced: [] })
  })

  it('uses the tone-matched phrasing', () => {
    const finance = texts(SAMPLE_MASTER, makeVariant('finance'))
    const tech = texts(SAMPLE_MASTER, makeVariant('tech'))
    expect(finance).toContain(
      'Quantified pricing elasticity across 4,000 SKUs, adding $2.1M in annual gross profit.',
    )
    expect(tech).toContain('Ran pricing experiments that lifted gross margin by 1.8%.')
  })

  it('follows variant order for sections, items and bullets', () => {
    const v = makeVariant()
    v.sections.reverse()
    sectionSel(v, 'sec-experience').items.reverse()
    itemSel(v, 'sec-experience', 'item-northwind').bullets.reverse()

    const { resume } = resolveVariant(SAMPLE_MASTER, v)
    expect(resume.sections[0]?.id).toBe('sec-skills')
    const experience = resume.sections.find((s) => s.id === 'sec-experience')
    expect(experience?.items.map((i) => i.id)).toEqual(['item-contoso', 'item-northwind'])
    expect(experience?.items[1]?.bullets.map((b) => b.id)).toEqual([
      'b-nw-diligence',
      'b-nw-dashboard',
      'b-nw-model',
    ])
  })

  it('skips excluded sections, items and bullets', () => {
    const v = makeVariant()
    sectionSel(v, 'sec-projects').included = false
    itemSel(v, 'sec-experience', 'item-contoso').included = false
    bulletSel(v, 'sec-experience', 'item-northwind', 'b-nw-diligence').included = false

    const { resume } = resolveVariant(SAMPLE_MASTER, v)
    expect(resume.sections.map((s) => s.id)).not.toContain('sec-projects')
    const experience = resume.sections.find((s) => s.id === 'sec-experience')
    expect(experience?.items.map((i) => i.id)).toEqual(['item-northwind'])
    expect(experience?.items[0]?.bullets.map((b) => b.id)).not.toContain('b-nw-diligence')
  })

  it('omits a section whose items are all excluded', () => {
    const v = makeVariant()
    itemSel(v, 'sec-projects', 'item-forecast').included = false
    const { resume } = resolveVariant(SAMPLE_MASTER, v)
    expect(resume.sections.map((s) => s.id)).not.toContain('sec-projects')
  })

  it('applies a variant-only override without touching the master', () => {
    const v = makeVariant()
    bulletSel(v, 'sec-experience', 'item-northwind', 'b-nw-dashboard').overrideText =
      '  Custom wording  '
    const bullet = resolveVariant(SAMPLE_MASTER, v)
      .resume.sections.flatMap((s) => s.items.flatMap((i) => i.bullets))
      .find((b) => b.id === 'b-nw-dashboard')
    expect(bullet).toEqual({ id: 'b-nw-dashboard', text: 'Custom wording', isOverridden: true })
    expect(texts()).not.toContain('Custom wording')
  })

  it('ignores a blank override', () => {
    const v = makeVariant()
    bulletSel(v, 'sec-education', 'item-degree', 'b-degree').overrideText = '   '
    expect(texts(SAMPLE_MASTER, v)).toContain('GPA 3.8/4.0, Dean’s List.')
  })

  it('flows master edits into every variant that has not overridden the bullet', () => {
    const finance = makeVariant('finance')
    const tech = makeVariant('tech')
    bulletSel(tech, 'sec-experience', 'item-northwind', 'b-nw-dashboard').overrideText = 'Tech only'

    const master = cloneMaster()
    const dashboard = master.sections[1]?.items[0]?.bullets[1]
    if (!dashboard?.phrasings[0]) throw new Error('fixture changed')
    dashboard.phrasings[0].text = 'Edited in master'

    expect(texts(master, finance)).toContain('Edited in master')
    expect(texts(master, tech)).toContain('Tech only')
    expect(texts(master, tech)).not.toContain('Edited in master')
  })

  it('falls back to the first phrasing when the chosen one was deleted', () => {
    const v = makeVariant()
    bulletSel(v, 'sec-experience', 'item-contoso', 'b-co-pricing').phrasingId = 'gone'
    expect(texts(SAMPLE_MASTER, v)).toContain(
      'Ran pricing experiments that lifted gross margin by 1.8%.',
    )
  })

  it('uses a title override when set', () => {
    const v = makeVariant()
    sectionSel(v, 'sec-experience').titleOverride = 'Professional Experience'
    const { resume } = resolveVariant(SAMPLE_MASTER, v)
    expect(resume.sections.find((s) => s.id === 'sec-experience')?.title).toBe(
      'Professional Experience',
    )
  })

  it('reports missing references and unplaced master content', () => {
    const v = makeVariant()
    const master = cloneMaster()
    master.sections = master.sections.filter((s) => s.id !== 'sec-projects')
    master.sections[0]?.items[0]?.bullets.push({
      id: 'b-new',
      phrasings: [{ id: 'b-new-p1', text: 'Brand new bullet' }],
      tags: [],
    })

    const { resume, diagnostics } = resolveVariant(master, v)
    expect(diagnostics.missing).toEqual([{ kind: 'section', id: 'sec-projects' }])
    expect(diagnostics.unplaced).toEqual([{ kind: 'bullet', id: 'b-new' }])
    expect(JSON.stringify(resume)).not.toContain('Brand new bullet')
  })
})
