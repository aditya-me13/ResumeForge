import { describe, expect, it } from 'vitest'
import { bulletSel, itemSel, makeVariant, sectionSel } from './testing/fixtures'
import {
  moveInArray,
  moveSection,
  moveVariantBullet,
  moveVariantItem,
  renameVariant,
  setBulletIncluded,
  setBulletOverride,
  setBulletPhrasing,
  setItemIncluded,
  setSectionIncluded,
  setVariantTone,
} from './variantEdits'

describe('moveInArray', () => {
  it('moves an element forwards and backwards', () => {
    expect(moveInArray(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
    expect(moveInArray(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
  })

  it.each([
    [-1, 0],
    [0, 3],
    [1, 1],
  ])('returns an unchanged copy for from=%i to=%i', (from, to) => {
    const list = ['a', 'b', 'c']
    const result = moveInArray(list, from, to)
    expect(result).toEqual(list)
    expect(result).not.toBe(list)
  })
})

describe('variant edits', () => {
  it('toggles a section without mutating the input', () => {
    const v = makeVariant()
    const next = setSectionIncluded(v, 'sec-projects', false)
    expect(sectionSel(next, 'sec-projects').included).toBe(false)
    expect(sectionSel(v, 'sec-projects').included).toBe(true)
  })

  it('moves a section to a new position', () => {
    const next = moveSection(makeVariant(), 'sec-skills', 1)
    expect(next.sections.map((s) => s.sectionId)).toEqual([
      'sec-summary',
      'sec-skills',
      'sec-experience',
      'sec-projects',
      'sec-education',
    ])
  })

  it('renames with trimming and ignores blank names', () => {
    const v = makeVariant()
    expect(renameVariant(v, '  Quant  ').name).toBe('Quant')
    expect(renameVariant(v, '   ')).toBe(v)
  })
})

describe('version-level content edits', () => {
  it('hides entries and bullets for this version only', () => {
    const v = makeVariant()
    const next = setBulletIncluded(setItemIncluded(v, 'item-contoso', false), 'b-nw-model', false)
    expect(itemSel(next, 'sec-experience', 'item-contoso').included).toBe(false)
    expect(bulletSel(next, 'sec-experience', 'item-northwind', 'b-nw-model').included).toBe(false)
    expect(itemSel(v, 'sec-experience', 'item-contoso').included).toBe(true)
  })

  it('reorders entries and bullets within their parent', () => {
    let v = moveVariantItem(makeVariant(), 'item-contoso', 0)
    v = moveVariantBullet(v, 'b-nw-diligence', 0)
    expect(sectionSel(v, 'sec-experience').items.map((i) => i.itemId)).toEqual([
      'item-contoso',
      'item-northwind',
    ])
    expect(itemSel(v, 'sec-experience', 'item-northwind').bullets[0]?.bulletId).toBe(
      'b-nw-diligence',
    )
  })

  it('chooses a wording and sets or clears an override', () => {
    let v = setBulletPhrasing(makeVariant(), 'b-co-pricing', 'b-co-pricing-p2')
    v = setBulletOverride(v, 'b-co-pricing', '  Custom text  ')
    const sel = bulletSel(v, 'sec-experience', 'item-contoso', 'b-co-pricing')
    expect(sel).toMatchObject({ phrasingId: 'b-co-pricing-p2', overrideText: 'Custom text' })

    v = setBulletOverride(v, 'b-co-pricing', '   ')
    expect(
      bulletSel(v, 'sec-experience', 'item-contoso', 'b-co-pricing').overrideText,
    ).toBeUndefined()
  })

  it('changes tone only when different', () => {
    const v = makeVariant('tech')
    expect(setVariantTone(v, 'tech')).toBe(v)
    expect(setVariantTone(v, 'finance').tone).toBe('finance')
  })
})
