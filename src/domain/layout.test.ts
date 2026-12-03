import { describe, expect, it } from 'vitest'
import { defaultColumn, setSectionColumn, setVariantStyle } from './layout'
import { resolveVariant } from './resolveVariant'
import { SAMPLE_MASTER } from './sampleMaster'
import { makeVariant, sectionSel } from './testing/fixtures'

describe('columns', () => {
  it('puts skills and education in the sidebar by default', () => {
    expect(defaultColumn('skills')).toBe('side')
    expect(defaultColumn('education')).toBe('side')
    expect(defaultColumn('experience')).toBe('main')
  })

  it('resolves each section to its default or chosen column', () => {
    const variant = setSectionColumn(makeVariant(), 'sec-experience', 'side')
    const { resume } = resolveVariant(SAMPLE_MASTER, variant)
    const columns = Object.fromEntries(resume.sections.map((s) => [s.id, s.column]))
    expect(columns).toMatchObject({
      'sec-experience': 'side',
      'sec-skills': 'side',
      'sec-summary': 'main',
    })
  })

  it('changes only the chosen section', () => {
    const before = makeVariant()
    const after = setSectionColumn(before, 'sec-skills', 'main')
    expect(sectionSel(after, 'sec-skills').column).toBe('main')
    expect(sectionSel(after, 'sec-summary').column).toBeUndefined()
    expect(sectionSel(before, 'sec-skills').column).toBeUndefined()
  })
})

describe('setVariantStyle', () => {
  it('merges a patch and normalizes it', () => {
    const variant = setVariantStyle(makeVariant(), { layout: 'sidebar', fontScale: 3 })
    expect(variant.style).toMatchObject({ layout: 'sidebar', fontScale: 1.15, theme: 'classic' })
  })

  it('passes the style through to the resolved resume', () => {
    const variant = setVariantStyle(makeVariant(), { theme: 'minimal' })
    expect(resolveVariant(SAMPLE_MASTER, variant).resume.style.theme).toBe('minimal')
  })
})
