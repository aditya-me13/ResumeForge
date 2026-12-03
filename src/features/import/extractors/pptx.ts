import JSZip from 'jszip'
import { cleanLines, type Extractor, type RawLine } from '../model'
import { attr, childElements, descendants, firstChild, parseXml } from './xml'

const slideNumber = (path: string) => Number(/slide(\d+)\.xml$/.exec(path)?.[1] ?? 0)

/** Reads slides in order; within a slide, text shapes top-to-bottom, then left-to-right. */
export async function extractPptx(data: ArrayBuffer): Promise<RawLine[]> {
  const zip = await JSZip.loadAsync(data)
  const slidePaths = Object.keys(zip.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/.test(path))
    .sort((a, b) => slideNumber(a) - slideNumber(b))
  if (slidePaths.length === 0) throw new Error('Not a PowerPoint file (no slides found)')

  const lines: RawLine[] = []
  for (const [index, path] of slidePaths.entries()) {
    const xml = await zip.file(path)?.async('string')
    if (!xml) continue
    const shapes = descendants(parseXml(xml), 'sp')
      .map((shape) => ({ shape, ...shapePosition(shape) }))
      .sort((a, b) => a.y - b.y || a.x - b.x)
    for (const { shape } of shapes) {
      const body = firstChild(shape, 'txBody')
      if (!body) continue
      for (const p of childElements(body, 'p')) lines.push(...paragraphLines(p, index + 1))
    }
  }
  return cleanLines(lines)
}

function shapePosition(shape: Element): { x: number; y: number } {
  const off = descendants(shape, 'off')[0]
  return { x: Number(attr(off, 'x') ?? 0), y: Number(attr(off, 'y') ?? 0) }
}

function paragraphLines(p: Element, page: number): RawLine[] {
  const props = firstChild(p, 'pPr')
  const level = Number(attr(props, 'lvl') ?? 0)
  const explicitBullet = props
    ? childElements(props).some((c) => c.localName === 'buChar' || c.localName === 'buAutoNum')
    : false
  const noBullet = props ? Boolean(firstChild(props, 'buNone')) : false
  const isListItem = !noBullet && (explicitBullet || level > 0)

  const segments: string[] = ['']
  let textRuns = 0
  let boldRuns = 0
  let fontSize: number | undefined
  for (const node of childElements(p)) {
    if (node.localName === 'br') {
      segments.push('')
    } else if (node.localName === 'r' || node.localName === 'fld') {
      const text = firstChild(node, 't')?.textContent ?? ''
      segments[segments.length - 1] += text
      if (text.trim()) {
        textRuns++
        const rPr = firstChild(node, 'rPr')
        if (['1', 'true'].includes(attr(rPr, 'b') ?? '')) boldRuns++
        const sz = attr(rPr, 'sz')
        if (sz && fontSize === undefined) fontSize = Number(sz) / 100
      }
    }
  }

  const bold = textRuns > 0 && boldRuns === textRuns
  return segments.map((text) => ({
    text,
    bold,
    fontSize,
    isListItem,
    listLevel: isListItem ? level : undefined,
    page,
  }))
}

export const pptxExtractor: Extractor = {
  kind: 'pptx',
  extract: async (data) => ({ source: 'pptx', lines: await extractPptx(data), warnings: [] }),
}
