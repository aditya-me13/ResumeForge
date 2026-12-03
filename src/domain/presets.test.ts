import { describe, expect, it } from 'vitest'
import { PRESETS, applyPreset } from './presets'
import { SAMPLE_MASTER } from './sampleMaster'
import { bulletSel, makeVariant } from './testing/fixtures'
import { setBulletOverride, setSectionIncluded } from './variantEdits'

const order = (v: { sections: { sectionId: string }[] }) => v.sections.map((s) => s.sectionId)

describe('applyPreset', () => {
  it('sets tone and style from the preset', () => {
    const variant = applyPreset(SAMPLE_MASTER, makeVariant(), 'tech')
    expect(variant.tone).toBe('tech')
    expect(variant.style).toEqual(PRESETS.tech.style)
  })

  it('orders sections the way the sector expects', () => {
    expect(order(applyPreset(SAMPLE_MASTER, makeVariant(), 'tech'))).toEqual([
      'sec-summary',
      'sec-skills',
      'sec-experience',
      'sec-projects',
      'sec-education',
    ])
    expect(order(applyPreset(SAMPLE_MASTER, makeVariant(), 'finance'))).toEqual([
      'sec-summary',
      'sec-education',
      'sec-experience',
      'sec-skills',
      'sec-projects',
    ])
  })

  it('switches bullets to wordings in the new tone', () => {
    const variant = applyPreset(SAMPLE_MASTER, makeVariant('neutral'), 'finance')
    expect(bulletSel(variant, 'sec-experience', 'item-contoso', 'b-co-pricing').phrasingId).toBe(
      'b-co-pricing-p2',
    )
  })

  it('keeps hidden content hidden and version-only text', () => {
    let variant = setSectionIncluded(makeVariant(), 'sec-projects', false)
    variant = setBulletOverride(variant, 'b-nw-model', 'My own words')
    const next = applyPreset(SAMPLE_MASTER, variant, 'consulting')
    expect(next.sections.find((s) => s.sectionId === 'sec-projects')?.included).toBe(false)
    expect(bulletSel(next, 'sec-experience', 'item-northwind', 'b-nw-model').overrideText).toBe(
      'My own words',
    )
  })

  it('does not change the input', () => {
    const variant = makeVariant()
    const before = structuredClone(variant)
    applyPreset(SAMPLE_MASTER, variant, 'academic')
    expect(variant).toEqual(before)
  })
})
