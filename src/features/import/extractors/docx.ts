import JSZip from 'jszip'
import { cleanLines, type Extractor, type RawLine } from '../model'
import { attr, childElements, descendants, firstChild, hasAncestor, parseXml } from './xml'

/**
 * Reads word/document.xml directly: paragraphs, soft breaks, bold, font size, list levels,
 * heading styles, tables (one line per simple row) and text boxes.
 */
export async function extractDocx(data: ArrayBuffer): Promise<RawLine[]> {
  const zip = await JSZip.loadAsync(data)
  const xml = await zip.file('word/document.xml')?.async('string')
  if (!xml) throw new Error('Not a Word document (word/document.xml missing)')

  const body = descendants(parseXml(xml), 'body')[0]
  if (!body) return []
  const lines: RawLine[] = []
  walkBlocks(body, lines)
  return cleanLines(lines)
}

function walkBlocks(container: Element, out: RawLine[]): void {
  for (const el of childElements(container)) {
    switch (el.localName) {
      case 'p':
        paragraphLines(el, out)
        break
      case 'tbl':
        tableLines(el, out)
        break
      case 'sdt':
        for (const content of childElements(el, 'sdtContent')) walkBlocks(content, out)
        break
      default:
        break
    }
  }
}

function tableLines(table: Element, out: RawLine[]): void {
  for (const row of childElements(table, 'tr')) {
    const cells = childElements(row, 'tc')
    const simple = cells.every(
      (cell) => childElements(cell, 'p').length <= 1 && childElements(cell, 'tbl').length === 0,
    )
    if (simple) {
      const parts = cells.flatMap((cell) => {
        const p = firstChild(cell, 'p')
        if (!p) return []
        const tmp: RawLine[] = []
        paragraphLines(p, tmp)
        return tmp
      })
      const texts = parts.map((p) => p.text.trim()).filter(Boolean)
      if (texts.length > 0) {
        out.push({
          text: texts.join(' | '),
          bold: parts[0]?.bold,
          fontSize: parts[0]?.fontSize,
          isListItem: parts.some((p) => p.isListItem),
        })
      }
    } else {
      for (const cell of cells) walkBlocks(cell, out)
    }
  }
}

function paragraphLines(p: Element, out: RawLine[]): void {
  // Text boxes anchored in this paragraph come first; skip VML fallbacks (duplicates).
  for (const box of descendants(p, 'txbxContent')) {
    if (!hasAncestor(box, 'Fallback', p) && !hasAncestor(box, 'txbxContent', p)) {
      walkBlocks(box, out)
    }
  }

  const props = firstChild(p, 'pPr')
  const style = attr(props && firstChild(props, 'pStyle'), 'val') ?? ''
  const numPr = props && firstChild(props, 'numPr')
  const level = Number(attr(numPr && firstChild(numPr, 'ilvl'), 'val') ?? 0)
  const isListItem = Boolean(numPr) || /list/i.test(style)
  const styleHint = /^title$/i.test(style)
    ? 'title'
    : /^heading\d?$|^heading/i.test(style)
      ? 'heading'
      : undefined

  const runs = descendants(p, 'r').filter(
    (r) => !hasAncestor(r, 'txbxContent', p) && !hasAncestor(r, 'Fallback', p),
  )
  let current = ''
  const segments: string[] = []
  let textRuns = 0
  let boldRuns = 0
  let fontSize: number | undefined

  for (const run of runs) {
    const runProps = firstChild(run, 'rPr')
    let hasText = false
    for (const node of childElements(run)) {
      if (node.localName === 't') {
        current += node.textContent ?? ''
        hasText = hasText || Boolean(node.textContent?.trim())
      } else if (node.localName === 'tab') {
        current += '\t'
      } else if (node.localName === 'br' || node.localName === 'cr') {
        segments.push(current)
        current = ''
      }
    }
    if (hasText) {
      textRuns++
      const b = runProps && firstChild(runProps, 'b')
      if (b && !['0', 'false'].includes(attr(b, 'val') ?? '')) boldRuns++
      const sz = attr(runProps && firstChild(runProps, 'sz'), 'val')
      if (sz && fontSize === undefined) fontSize = Number(sz) / 2
    }
  }
  segments.push(current)

  const bold = textRuns > 0 && boldRuns === textRuns
  for (const segment of segments) {
    out.push({
      text: segment.replace(/\t+/g, ' | '),
      bold: bold || styleHint !== undefined,
      fontSize,
      isListItem,
      listLevel: isListItem ? level : undefined,
      styleHint,
    })
  }
}

export const docxExtractor: Extractor = {
  kind: 'docx',
  extract: async (data) => ({ source: 'docx', lines: await extractDocx(data), warnings: [] }),
}
