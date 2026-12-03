import { describe, expect, it } from 'vitest'
import { assessFit, tightenStyle } from './fit'
import { DEFAULT_STYLE } from './style'

describe('assessFit', () => {
  it('reports a page with room to spare as fitting', () => {
    expect(assessFit(500, 1000)).toEqual({ pages: 1, fill: 0.5, state: 'fits' })
  })

  it('reports a nearly full page as tight', () => {
    expect(assessFit(960, 1000).state).toBe('tight')
  })

  it('reports overflow and the number of pages used', () => {
    expect(assessFit(1500, 1000)).toEqual({ pages: 2, fill: 1.5, state: 'over' })
  })

  it('counts an exactly full page as one page', () => {
    expect(assessFit(1000, 1000)).toMatchObject({ pages: 1, state: 'tight' })
  })

  it('judges fill against the target page count', () => {
    expect(assessFit(1500, 1000, 2)).toMatchObject({ pages: 2, fill: 0.75, state: 'fits' })
  })

  it('treats a missing measurement as fitting', () => {
    expect(assessFit(0, 0).state).toBe('fits')
  })
})

describe('tightenStyle', () => {
  it('tightens spacing before text size', () => {
    expect(tightenStyle({ ...DEFAULT_STYLE, density: 'airy' })?.density).toBe('normal')
    expect(tightenStyle({ ...DEFAULT_STYLE, density: 'normal' })?.density).toBe('compact')
  })

  it('then reduces the text size in steps', () => {
    const next = tightenStyle({ ...DEFAULT_STYLE, density: 'compact', fontScale: 1 })
    expect(next).toMatchObject({ density: 'compact', fontScale: 0.95 })
  })

  it('stops when nothing is left to tighten', () => {
    expect(tightenStyle({ ...DEFAULT_STYLE, density: 'compact', fontScale: 0.85 })).toBeUndefined()
  })
})
