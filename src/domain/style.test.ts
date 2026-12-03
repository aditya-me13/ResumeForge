import { describe, expect, it } from 'vitest'
import { DEFAULT_STYLE, clampFontScale, normalizeStyle, pageTokens } from './style'

describe('normalizeStyle', () => {
  it('returns the defaults for missing input', () => {
    expect(normalizeStyle()).toEqual(DEFAULT_STYLE)
  })

  it('keeps valid values and replaces invalid ones field by field', () => {
    const style = normalizeStyle({
      theme: 'modern',
      accent: 'red',
      density: 'squashed' as never,
      paper: 'letter',
    })
    expect(style).toMatchObject({
      theme: 'modern',
      accent: DEFAULT_STYLE.accent,
      density: DEFAULT_STYLE.density,
      paper: 'letter',
    })
  })
})

describe('clampFontScale', () => {
  it.each([
    [1, 1],
    [0.5, 0.85],
    [2, 1.15],
    [1.02, 1],
    [1.03, 1.05],
    [Number.NaN, 1],
    ['1.1', 1],
  ])('%s → %s', (input, expected) => {
    expect(clampFontScale(input)).toBe(expected)
  })
})

describe('pageTokens', () => {
  it('maps paper sizes to millimetres', () => {
    expect(pageTokens({ paper: 'a4' }).paper).toEqual({ widthMm: 210, heightMm: 297 })
    expect(pageTokens({ paper: 'letter' }).paper).toEqual({ widthMm: 215.9, heightMm: 279.4 })
  })

  it('scales every text size with the font scale', () => {
    const normal = pageTokens({ fontScale: 1 })
    const larger = pageTokens({ fontScale: 1.1 })
    expect(larger.sizePt.base).toBeCloseTo(normal.sizePt.base * 1.1, 1)
    expect(larger.sizePt.name).toBeGreaterThan(normal.sizePt.name)
  })

  it('uses tighter spacing and margins for compact density', () => {
    const compact = pageTokens({ density: 'compact' })
    const airy = pageTokens({ density: 'airy' })
    expect(compact.gapPt.section).toBeLessThan(airy.gapPt.section)
    expect(compact.margin.yMm).toBeLessThan(airy.margin.yMm)
    expect(compact.sizePt.base).toBeLessThan(airy.sizePt.base)
  })

  it('takes fonts and header style from the theme', () => {
    expect(pageTokens({ theme: 'modern' })).toMatchObject({
      font: { body: 'sans', heading: 'sans' },
      headerAlign: 'left',
      sectionTitle: 'bar',
    })
    expect(pageTokens({ theme: 'executive' }).font).toEqual({ body: 'sans', heading: 'serif' })
  })

  it('widens the sidebar share with the sidebar width', () => {
    expect(pageTokens({ sidebarWidth: 'narrow' }).sidebarRatio).toBeLessThan(
      pageTokens({ sidebarWidth: 'wide' }).sidebarRatio,
    )
  })
})
