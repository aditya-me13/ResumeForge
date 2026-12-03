import { describe, expect, it } from 'vitest'
import { itemSel, makeVariant, sectionSel } from '../../domain/testing/fixtures'
import { reorderFromDrop } from './dnd'

const ref = (kind: 'section' | 'item' | 'bullet', id: string, parentId: string) => ({
  kind,
  id,
  parentId,
})

describe('reorderFromDrop', () => {
  it('moves a section onto another section position', () => {
    const v = reorderFromDrop(
      makeVariant(),
      ref('section', 'sec-skills', 'root'),
      ref('section', 'sec-experience', 'root'),
    )
    expect(v.sections.map((s) => s.sectionId).slice(0, 3)).toEqual([
      'sec-summary',
      'sec-skills',
      'sec-experience',
    ])
  })

  it('moves an entry within its section', () => {
    const v = reorderFromDrop(
      makeVariant(),
      ref('item', 'item-contoso', 'sec-experience'),
      ref('item', 'item-northwind', 'sec-experience'),
    )
    expect(sectionSel(v, 'sec-experience').items[0]?.itemId).toBe('item-contoso')
  })

  it('moves a bullet within its entry', () => {
    const v = reorderFromDrop(
      makeVariant(),
      ref('bullet', 'b-nw-model', 'item-northwind'),
      ref('bullet', 'b-nw-diligence', 'item-northwind'),
    )
    expect(itemSel(v, 'sec-experience', 'item-northwind').bullets.map((b) => b.bulletId)).toEqual([
      'b-nw-dashboard',
      'b-nw-diligence',
      'b-nw-model',
    ])
  })

  it.each([
    [
      'across parents',
      ref('bullet', 'b-nw-model', 'item-northwind'),
      ref('bullet', 'b-co-pipeline', 'item-contoso'),
    ],
    [
      'across kinds',
      ref('item', 'item-contoso', 'sec-experience'),
      ref('section', 'sec-skills', 'root'),
    ],
    ['onto itself', ref('section', 'sec-skills', 'root'), ref('section', 'sec-skills', 'root')],
    ['with missing data', ref('section', 'sec-skills', 'root'), undefined],
  ])('ignores drops %s', (_, active, over) => {
    const v = makeVariant()
    expect(reorderFromDrop(v, active, over)).toBe(v)
  })
})
