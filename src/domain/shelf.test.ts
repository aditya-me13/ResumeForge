import { describe, expect, it } from 'vitest'
import { SAMPLE_MASTER } from './sampleMaster'
import { collectShelf } from './shelf'
import { makeVariant } from './testing/fixtures'
import {
  setBulletIncluded,
  setItemIncluded,
  setSectionIncluded,
  setBulletOverride,
} from './variantEdits'

describe('collectShelf', () => {
  it('is empty when everything is shown', () => {
    expect(collectShelf(SAMPLE_MASTER, makeVariant())).toEqual([])
  })

  it('lists hidden sections, entries and bullets with context', () => {
    let v = setSectionIncluded(makeVariant(), 'sec-projects', false)
    v = setItemIncluded(v, 'item-contoso', false)
    v = setBulletIncluded(v, 'b-nw-diligence', false)

    expect(collectShelf(SAMPLE_MASTER, v)).toEqual([
      {
        kind: 'bullet',
        id: 'b-nw-diligence',
        label: 'Led commercial due diligence on a $40M SaaS acquisition.',
        context: 'Senior Analyst',
      },
      { kind: 'item', id: 'item-contoso', label: 'Data Analyst', context: 'Experience' },
      { kind: 'section', id: 'sec-projects', label: 'Projects' },
    ])
  })

  it('lists only the hidden parent, not its hidden children', () => {
    let v = setBulletIncluded(makeVariant(), 'b-forecast', false)
    v = setSectionIncluded(v, 'sec-projects', false)
    expect(collectShelf(SAMPLE_MASTER, v).map((e) => e.id)).toEqual(['sec-projects'])
  })

  it('labels hidden bullets with this version’s own text', () => {
    let v = setBulletOverride(makeVariant(), 'b-degree', 'Graduated with honors')
    v = setBulletIncluded(v, 'b-degree', false)
    expect(collectShelf(SAMPLE_MASTER, v)[0]?.label).toBe('Graduated with honors')
  })
})
