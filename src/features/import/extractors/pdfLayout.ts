import { cleanLines, type RawLine } from '../model'

/** A positioned text run from a PDF page (PDF coordinates: y grows upwards). */
export interface PdfTextRun {
  str: string
  x: number
  y: number
  width: number
  fontSize: number
  fontName: string
}

export interface PdfPage {
  width: number
  runs: PdfTextRun[]
}

interface Segment {
  runs: PdfTextRun[]
  x: number
  y: number
  text: string
}

const DATE_ONLY =
  /^(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?(?:\d{1,2}\/)?\d{4}(?:\s*(?:-|–|—|to)\s*(?:(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+)?(?:\d{1,2}\/)?\d{4}|present|current|now))?$/i

/** Most frequent value by total text length (the body font/size of the document). */
function dominant<K>(runs: PdfTextRun[], key: (run: PdfTextRun) => K): K | undefined {
  const weights = new Map<K, number>()
  for (const run of runs) weights.set(key(run), (weights.get(key(run)) ?? 0) + run.str.length)
  let best: K | undefined
  let bestWeight = -1
  for (const [k, w] of weights) {
    if (w > bestWeight) {
      best = k
      bestWeight = w
    }
  }
  return best
}

function joinRuns(runs: PdfTextRun[]): string {
  let text = ''
  let prev: PdfTextRun | undefined
  for (const run of runs) {
    const gap = prev ? run.x - (prev.x + prev.width) : 0
    const needsSpace =
      prev !== undefined && gap > run.fontSize * 0.2 && !/\s$/.test(text) && !/^\s/.test(run.str)
    text += (needsSpace ? ' ' : '') + run.str
    prev = run
  }
  return text.replace(/\s+/g, ' ').trim()
}

/** Groups runs into visual rows (top to bottom), then splits rows at wide horizontal gaps. */
function segmentsOf(page: PdfPage): Segment[] {
  const runs = page.runs
    .filter((r) => r.str.trim().length > 0)
    .sort((a, b) => b.y - a.y || a.x - b.x)

  const rows: PdfTextRun[][] = []
  for (const run of runs) {
    const row = rows.at(-1)
    const rowY = row?.[0]?.y
    if (row && rowY !== undefined && Math.abs(rowY - run.y) <= Math.max(2, run.fontSize * 0.4)) {
      row.push(run)
    } else {
      rows.push([run])
    }
  }

  const segments: Segment[] = []
  for (const row of rows) {
    row.sort((a, b) => a.x - b.x)
    let current: PdfTextRun[] = []
    for (const run of row) {
      const prev = current.at(-1)
      if (prev && run.x - (prev.x + prev.width) > Math.max(run.fontSize * 2.5, 18)) {
        segments.push(toSegment(current))
        current = []
      }
      current.push(run)
    }
    if (current.length > 0) segments.push(toSegment(current))
  }
  return segments
}

function toSegment(runs: PdfTextRun[]): Segment {
  const first = runs[0]
  return { runs, x: first?.x ?? 0, y: first?.y ?? 0, text: joinRuns(runs) }
}

/**
 * Finds the left edge of a second text column: a cluster of segment start positions that holds
 * a fair share of the page's segments and sits well to the right of the main left edge.
 */
export function findColumnSplit(segments: { x: number; text: string }[], pageWidth: number) {
  const candidates = segments.filter((s) => !DATE_ONLY.test(s.text))
  if (candidates.length < 6) return undefined
  const buckets = new Map<number, number>()
  for (const s of candidates) {
    const key = Math.round(s.x / 5) * 5
    buckets.set(key, (buckets.get(key) ?? 0) + 1)
  }
  const leftEdge = Math.min(...candidates.map((s) => s.x))
  const minShare = Math.max(3, candidates.length * 0.2)
  const edges = [...buckets.entries()]
    .filter(([x, count]) => count >= minShare && x - leftEdge >= pageWidth * 0.25)
    .map(([x]) => x)
  return edges.length > 0 ? Math.min(...edges) - 5 : undefined
}

/**
 * Converts positioned PDF text into reading-order lines:
 * rows top to bottom; a detected second column is read after the first; right-aligned dates
 * stay on their row (joined with " | "); bold = a font other than the body font.
 */
export function pdfPagesToLines(pages: PdfPage[]): RawLine[] {
  const allRuns = pages.flatMap((p) => p.runs).filter((r) => r.str.trim())
  const bodyFont = dominant(allRuns, (r) => r.fontName)

  const lines: RawLine[] = []
  pages.forEach((page, index) => {
    const segments = segmentsOf(page)
    const split = findColumnSplit(segments, page.width)
    const columns =
      split === undefined
        ? [segments]
        : [segments.filter((s) => s.x < split), segments.filter((s) => s.x >= split)]

    for (const column of columns) {
      // Re-join segments that share a row within the column (e.g. title + right-aligned date).
      const rows: Segment[][] = []
      for (const segment of column) {
        const row = rows.at(-1)
        const rowY = row?.[0]?.y
        const size = segment.runs[0]?.fontSize ?? 10
        if (row && rowY !== undefined && Math.abs(rowY - segment.y) <= Math.max(2, size * 0.4)) {
          row.push(segment)
        } else {
          rows.push([segment])
        }
      }
      for (const row of rows) {
        const runs = row.flatMap((s) => s.runs)
        const textRuns = runs.filter((r) => r.str.trim())
        lines.push({
          text: row.map((s) => s.text).join(' | '),
          fontSize: Math.max(...runs.map((r) => r.fontSize)),
          bold: textRuns.length > 0 && textRuns.every((r) => r.fontName !== bodyFont),
          page: index + 1,
        })
      }
    }
  })
  return cleanLines(lines)
}
