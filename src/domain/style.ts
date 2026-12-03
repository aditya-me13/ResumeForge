/**
 * How a version looks: a small, curated set of choices so every combination stays professional.
 * Renderer-agnostic: `pageTokens` turns a style into concrete sizes that both the on-screen page
 * and the PDF use.
 */

export const THEME_IDS = ['classic', 'modern', 'minimal', 'executive'] as const
export type ThemeId = (typeof THEME_IDS)[number]

export const DENSITIES = ['compact', 'normal', 'airy'] as const
export type Density = (typeof DENSITIES)[number]

export const PAPER_SIZES = ['a4', 'letter'] as const
export type PaperSize = (typeof PAPER_SIZES)[number]

export const LAYOUTS = ['single', 'sidebar'] as const
export type Layout = (typeof LAYOUTS)[number]

export const SIDEBAR_WIDTHS = ['narrow', 'medium', 'wide'] as const
export type SidebarWidth = (typeof SIDEBAR_WIDTHS)[number]

export const COLUMNS = ['main', 'side'] as const
export type Column = (typeof COLUMNS)[number]

/** Curated accent colours; all have enough contrast on white for headings. */
export const ACCENTS = [
  { id: 'navy', label: 'Navy', hex: '#1f4e79' },
  { id: 'charcoal', label: 'Charcoal', hex: '#2f3437' },
  { id: 'teal', label: 'Teal', hex: '#0f6b6b' },
  { id: 'forest', label: 'Forest', hex: '#2e5e3a' },
  { id: 'burgundy', label: 'Burgundy', hex: '#7a1f2b' },
  { id: 'plum', label: 'Plum', hex: '#5b2a6e' },
] as const

export const FONT_SCALE = { min: 0.85, max: 1.15, step: 0.05 } as const

export interface VariantStyle {
  theme: ThemeId
  /** A hex colour, normally one of ACCENTS. */
  accent: string
  density: Density
  /** Multiplies every text size; kept within FONT_SCALE. */
  fontScale: number
  paper: PaperSize
  layout: Layout
  sidebarWidth: SidebarWidth
}

export const DEFAULT_STYLE: Readonly<VariantStyle> = {
  theme: 'classic',
  accent: '#1f4e79',
  density: 'normal',
  fontScale: 1,
  paper: 'a4',
  layout: 'single',
  sidebarWidth: 'medium',
}

const HEX = /^#[0-9a-f]{6}$/i

const oneOf = <T extends string>(options: readonly T[], value: unknown, fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback

/** Rounds to the nearest step and keeps the value in range, so sizes stay predictable. */
export function clampFontScale(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_STYLE.fontScale
  const stepped = Math.round(value / FONT_SCALE.step) * FONT_SCALE.step
  const clamped = Math.min(FONT_SCALE.max, Math.max(FONT_SCALE.min, stepped))
  return Math.round(clamped * 100) / 100
}

/** Fills missing or invalid fields with defaults. Accepts anything (stored data may be old). */
export function normalizeStyle(style?: Partial<VariantStyle>): VariantStyle {
  const s = style ?? {}
  return {
    theme: oneOf(THEME_IDS, s.theme, DEFAULT_STYLE.theme),
    accent: typeof s.accent === 'string' && HEX.test(s.accent) ? s.accent : DEFAULT_STYLE.accent,
    density: oneOf(DENSITIES, s.density, DEFAULT_STYLE.density),
    fontScale: clampFontScale(s.fontScale ?? DEFAULT_STYLE.fontScale),
    paper: oneOf(PAPER_SIZES, s.paper, DEFAULT_STYLE.paper),
    layout: oneOf(LAYOUTS, s.layout, DEFAULT_STYLE.layout),
    sidebarWidth: oneOf(SIDEBAR_WIDTHS, s.sidebarWidth, DEFAULT_STYLE.sidebarWidth),
  }
}

// ---- Tokens: concrete measurements for renderers ----

export type FontFamily = 'serif' | 'sans'

export interface PageTokens {
  paper: { widthMm: number; heightMm: number }
  margin: { xMm: number; yMm: number }
  font: { body: FontFamily; heading: FontFamily }
  sizePt: { base: number; name: number; sectionTitle: number; small: number }
  lineHeight: number
  gapPt: { section: number; item: number; bullet: number }
  accent: string
  headerAlign: 'left' | 'center'
  sectionTitle: 'rule' | 'bar' | 'plain'
  /** Share of the content width used by the sidebar in the two-column layout. */
  sidebarRatio: number
}

export const PAPER_MM: Record<PaperSize, { widthMm: number; heightMm: number }> = {
  a4: { widthMm: 210, heightMm: 297 },
  letter: { widthMm: 215.9, heightMm: 279.4 },
}

interface ThemeDefinition {
  label: string
  description: string
  font: { body: FontFamily; heading: FontFamily }
  headerAlign: PageTokens['headerAlign']
  sectionTitle: PageTokens['sectionTitle']
}

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  classic: {
    label: 'Classic',
    description: 'Serif, centred header, ruled section titles',
    font: { body: 'serif', heading: 'serif' },
    headerAlign: 'center',
    sectionTitle: 'rule',
  },
  modern: {
    label: 'Modern',
    description: 'Clean sans-serif, left-aligned, accent bar titles',
    font: { body: 'sans', heading: 'sans' },
    headerAlign: 'left',
    sectionTitle: 'bar',
  },
  minimal: {
    label: 'Minimal',
    description: 'Sans-serif with quiet, unruled titles',
    font: { body: 'sans', heading: 'sans' },
    headerAlign: 'left',
    sectionTitle: 'plain',
  },
  executive: {
    label: 'Executive',
    description: 'Serif headings over a sans-serif body',
    font: { body: 'sans', heading: 'serif' },
    headerAlign: 'center',
    sectionTitle: 'rule',
  },
}

const DENSITY_TOKENS: Record<
  Density,
  {
    base: number
    lineHeight: number
    margin: PageTokens['margin']
    gap: PageTokens['gapPt']
  }
> = {
  compact: {
    base: 9.5,
    lineHeight: 1.25,
    margin: { xMm: 13, yMm: 11 },
    gap: { section: 7, item: 4, bullet: 0.5 },
  },
  normal: {
    base: 10.5,
    lineHeight: 1.35,
    margin: { xMm: 18, yMm: 16 },
    gap: { section: 10, item: 6, bullet: 1 },
  },
  airy: {
    base: 11,
    lineHeight: 1.45,
    margin: { xMm: 20, yMm: 20 },
    gap: { section: 13, item: 8, bullet: 2 },
  },
}

const SIDEBAR_RATIO: Record<SidebarWidth, number> = { narrow: 0.28, medium: 0.33, wide: 0.38 }

const round = (n: number) => Math.round(n * 100) / 100

/** Resolves a style into concrete measurements (points and millimetres). */
export function pageTokens(input: Partial<VariantStyle> = {}): PageTokens {
  const style = normalizeStyle(input)
  const theme = THEMES[style.theme]
  const density = DENSITY_TOKENS[style.density]
  const base = density.base * style.fontScale
  return {
    paper: PAPER_MM[style.paper],
    margin: density.margin,
    font: theme.font,
    sizePt: {
      base: round(base),
      name: round(base * 1.9),
      sectionTitle: round(base * 1.05),
      small: round(base * 0.9),
    },
    lineHeight: density.lineHeight,
    gapPt: density.gap,
    accent: style.accent,
    headerAlign: theme.headerAlign,
    sectionTitle: theme.sectionTitle,
    sidebarRatio: SIDEBAR_RATIO[style.sidebarWidth],
  }
}
