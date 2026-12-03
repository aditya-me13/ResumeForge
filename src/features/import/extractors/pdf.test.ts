// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { makePdf } from '../testing/makePdf'
import { createPdfExtractor, type PdfjsLike } from './pdf'
import { findColumnSplit, pdfPagesToLines } from './pdfLayout'

const loadNodePdfjs = async () =>
  (await import('pdfjs-dist/legacy/build/pdf.mjs')) as unknown as PdfjsLike

const extractor = createPdfExtractor(loadNodePdfjs)
const toBuffer = (bytes: Uint8Array) => bytes.slice().buffer

describe('pdf extractor (real PDF through pdf.js)', () => {
  it('reads lines in order with bold, size and right-aligned dates kept on their row', async () => {
    const pdf = makePdf([
      [
        { text: 'Jane Doe', x: 72, y: 740, size: 18, bold: true },
        { text: 'jane@example.com', x: 72, y: 722 },
        { text: 'EXPERIENCE', x: 72, y: 690, size: 12, bold: true },
        { text: 'Engineer', x: 72, y: 672, bold: true },
        { text: 'Jan 2020 – Present', x: 450, y: 672 },
        { text: '\u2022 Built a pricing engine used by 3 teams', x: 80, y: 658 },
        { text: '\u2022 Cut costs by 20 percent across the platform', x: 80, y: 646 },
      ],
    ])
    const doc = await extractor.extract(toBuffer(pdf))
    expect(doc.warnings).toEqual([])
    expect(doc.lines).toEqual([
      expect.objectContaining({ text: 'Jane Doe', bold: true, fontSize: 18 }),
      expect.objectContaining({ text: 'jane@example.com', bold: false }),
      expect.objectContaining({ text: 'EXPERIENCE', bold: true, fontSize: 12 }),
      expect.objectContaining({ text: 'Engineer | Jan 2020 – Present' }),
      expect.objectContaining({ text: '• Built a pricing engine used by 3 teams' }),
      expect.objectContaining({ text: '• Cut costs by 20 percent across the platform' }),
    ])
  })

  it('reads a two-column layout column by column', async () => {
    const left = ['SKILLS', 'Python', 'SQL', 'Excel'].map((text, i) => ({
      text,
      x: 40,
      y: 700 - i * 14,
    }))
    const right = ['EXPERIENCE', 'Engineer at Acme', 'Built things', 'Shipped stuff'].map(
      (text, i) => ({ text, x: 240, y: 700 - i * 14 }),
    )
    const doc = await extractor.extract(toBuffer(makePdf([[...left, ...right]])))
    expect(doc.lines.map((l) => l.text)).toEqual([
      'SKILLS',
      'Python',
      'SQL',
      'Excel',
      'EXPERIENCE',
      'Engineer at Acme',
      'Built things',
      'Shipped stuff',
    ])
  })

  it('warns about PDFs without selectable text', async () => {
    const doc = await extractor.extract(toBuffer(makePdf([[{ text: 'x', x: 72, y: 700 }]])))
    expect(doc.lines).toEqual([])
    expect(doc.warnings[0]).toMatch(/no selectable text/)
  })
})

describe('pdf layout helpers', () => {
  it('does not treat right-aligned dates as a second column', () => {
    const segments = Array.from({ length: 8 }, (_, i) => [
      { x: 72, text: `Role ${i}` },
      { x: 440 + (i % 3) * 7, text: `Jan 20${10 + i} – Present` },
    ]).flat()
    expect(findColumnSplit(segments, 612)).toBeUndefined()
  })

  it('inserts spaces between runs separated by a visible gap', () => {
    const lines = pdfPagesToLines([
      {
        width: 612,
        runs: [
          { str: 'Hello', x: 72, y: 700, width: 25, fontSize: 10, fontName: 'f1' },
          { str: 'world', x: 100, y: 700, width: 25, fontSize: 10, fontName: 'f1' },
        ],
      },
    ])
    expect(lines.map((l) => l.text)).toEqual(['Hello world'])
  })
})
