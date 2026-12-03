import type { CSSProperties } from 'react'
import type { FontFamily, PageTokens } from '../../domain'

/** Web font stacks for each family. The PDF maps the same families to its built-in fonts. */
export const FONT_STACKS: Record<FontFamily, string> = {
  serif: "Georgia, 'Times New Roman', Times, serif",
  sans: "'Helvetica Neue', Helvetica, Arial, sans-serif",
}

const MM_TO_PX = 96 / 25.4

export const mmToPx = (mm: number) => mm * MM_TO_PX

/** Theme tokens as CSS custom properties on the page element. */
export function pageCssVariables(tokens: PageTokens): CSSProperties {
  const vars: Record<`--${string}`, string> = {
    '--page-width': `${tokens.paper.widthMm}mm`,
    '--page-height': `${tokens.paper.heightMm}mm`,
    '--page-margin-x': `${tokens.margin.xMm}mm`,
    '--page-margin-y': `${tokens.margin.yMm}mm`,
    '--page-font-body': FONT_STACKS[tokens.font.body],
    '--page-font-heading': FONT_STACKS[tokens.font.heading],
    '--page-size-base': `${tokens.sizePt.base}pt`,
    '--page-size-name': `${tokens.sizePt.name}pt`,
    '--page-size-title': `${tokens.sizePt.sectionTitle}pt`,
    '--page-size-small': `${tokens.sizePt.small}pt`,
    '--page-line-height': String(tokens.lineHeight),
    '--page-gap-section': `${tokens.gapPt.section}pt`,
    '--page-gap-item': `${tokens.gapPt.item}pt`,
    '--page-gap-bullet': `${tokens.gapPt.bullet}pt`,
    '--page-accent': tokens.accent,
    '--page-sidebar': `${tokens.sidebarRatio * 100}%`,
  }
  return vars as CSSProperties
}

/** Height available for content on one page, in CSS pixels. */
export const usablePageHeightPx = (tokens: PageTokens) =>
  mmToPx(tokens.paper.heightMm - 2 * tokens.margin.yMm)
