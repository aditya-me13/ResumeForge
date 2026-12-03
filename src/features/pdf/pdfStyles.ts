import type { FontFamily, PageTokens } from '../../domain'

/** PDF built-in fonts: always available, no download, and text stays selectable. */
const PDF_FONTS: Record<FontFamily, string> = {
  serif: 'Times-Roman',
  sans: 'Helvetica',
}

export const pdfFont = (family: FontFamily) => PDF_FONTS[family]

const MM_TO_PT = 72 / 25.4
export const mmToPt = (mm: number) => Math.round(mm * MM_TO_PT * 100) / 100

export const PDF_PAGE_SIZE = { a4: 'A4', letter: 'LETTER' } as const

export const TEXT_COLOR = '#1a1a1a'
export const MUTED_COLOR = '#555555'
export const DIVIDER_COLOR = '#e2e4e8'

/** Plain style objects for each element, derived from the same tokens as the on-screen page. */
export function pdfStyles(tokens: PageTokens) {
  const body = pdfFont(tokens.font.body)
  const heading = pdfFont(tokens.font.heading)
  const center = tokens.headerAlign === 'center'

  const sectionTitleVariant =
    tokens.sectionTitle === 'rule'
      ? { paddingBottom: 2, borderBottomWidth: 1, borderBottomColor: tokens.accent }
      : tokens.sectionTitle === 'bar'
        ? { paddingLeft: 6, borderLeftWidth: 3, borderLeftColor: tokens.accent }
        : { color: MUTED_COLOR, fontSize: tokens.sizePt.small, letterSpacing: 1.4 }

  return {
    page: {
      paddingVertical: mmToPt(tokens.margin.yMm),
      paddingHorizontal: mmToPt(tokens.margin.xMm),
      color: TEXT_COLOR,
      fontFamily: body,
      fontSize: tokens.sizePt.base,
      lineHeight: tokens.lineHeight,
    },
    header: { marginBottom: tokens.gapPt.section, textAlign: center ? 'center' : 'left' },
    name: {
      color: tokens.accent,
      fontFamily: heading,
      fontSize: tokens.sizePt.name,
      fontWeight: 'bold',
      lineHeight: 1.15,
    },
    headline: { marginTop: 2, color: MUTED_COLOR, fontStyle: 'italic' },
    contact: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: center ? 'center' : 'flex-start',
      marginTop: 4,
      fontSize: tokens.sizePt.small,
    },
    contactEntry: { marginRight: 12, color: TEXT_COLOR, textDecoration: 'none' },
    columns: { flexDirection: 'row' },
    sideColumn: {
      width: `${tokens.sidebarRatio * 100}%`,
      paddingRight: mmToPt(5),
      marginRight: mmToPt(7),
      borderRightWidth: 1,
      borderRightColor: DIVIDER_COLOR,
    },
    mainColumn: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
    section: { marginTop: tokens.gapPt.section },
    firstSection: { marginTop: 0 },
    sectionTitle: {
      marginBottom: 4,
      color: tokens.accent,
      fontFamily: heading,
      fontSize: tokens.sizePt.sectionTitle,
      fontWeight: 'bold',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      ...sectionTitleVariant,
    },
    item: { marginBottom: tokens.gapPt.item },
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    stacked: { flexDirection: 'column' },
    heading: { fontWeight: 'bold', flexShrink: 1, paddingRight: 12 },
    sub: { color: MUTED_COLOR, fontStyle: 'italic', flexShrink: 1, paddingRight: 12 },
    bulletRow: { flexDirection: 'row', marginTop: tokens.gapPt.bullet },
    bulletMark: { width: 10 },
    bulletText: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
    paragraph: { marginBottom: 3 },
    bold: { fontWeight: 'bold' },
  } as const
}

export type PdfStyles = ReturnType<typeof pdfStyles>
