import { DENSITIES, FONT_SCALE, clampFontScale, normalizeStyle, type VariantStyle } from './style'

export type FitState = 'fits' | 'tight' | 'over'

export interface FitReport {
  /** Pages the content fills, at least 1. */
  pages: number
  /** How full the target page count is: 0.9 means 90 %. Above 1 means overflow. */
  fill: number
  state: FitState
}

/** Above this share of the last allowed page the page counts as "tight". */
export const TIGHT_THRESHOLD = 0.93

/**
 * Judges how a measured page compares with the target page count. Heights may be in any unit as
 * long as both use the same one.
 */
export function assessFit(contentHeight: number, pageHeight: number, targetPages = 1): FitReport {
  if (pageHeight <= 0 || contentHeight <= 0) return { pages: 1, fill: 0, state: 'fits' }
  const fill = contentHeight / (pageHeight * targetPages)
  const pages = Math.max(1, Math.ceil(contentHeight / pageHeight - 0.001))
  const state: FitState = fill > 1.001 ? 'over' : fill >= TIGHT_THRESHOLD ? 'tight' : 'fits'
  return { pages, fill: Math.round(fill * 1000) / 1000, state }
}

/**
 * One step tighter, or undefined when nothing is left to tighten. Spacing goes first, then text
 * size, in small steps, so the result keeps its look for as long as possible.
 */
export function tightenStyle(input: Partial<VariantStyle>): VariantStyle | undefined {
  const style = normalizeStyle(input)
  const densityIndex = DENSITIES.indexOf(style.density)
  if (densityIndex > 0) {
    const tighter = DENSITIES[densityIndex - 1]
    if (tighter) return { ...style, density: tighter }
  }
  if (style.fontScale > FONT_SCALE.min) {
    return { ...style, fontScale: clampFontScale(style.fontScale - FONT_SCALE.step) }
  }
  return undefined
}
