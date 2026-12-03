import { describe, expect, it } from 'vitest'
import { makeVariant, sectionSel } from './testing/fixtures'
import { moveInArray, moveSection, renameVariant, setSectionIncluded } from './variantEdits'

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
