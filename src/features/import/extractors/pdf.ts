import type { Extractor } from '../model'
import { pdfPagesToLines, type PdfPage } from './pdfLayout'

/** The part of the pdf.js API this extractor needs (lets tests use the Node build). */
export interface PdfjsLike {
  getDocument(params: { data: Uint8Array; isEvalSupported?: boolean; verbosity?: number }): {
    promise: Promise<{
      numPages: number
      getPage(n: number): Promise<{
        getViewport(params: { scale: number }): { width: number }
        getTextContent(): Promise<{ items: unknown[] }>
      }>
    }>
    destroy(): Promise<void>
  }
}

async function loadBrowserPdfjs(): Promise<PdfjsLike> {
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  return pdfjs as unknown as PdfjsLike
}

interface TextItemLike {
  str: string
  transform: number[]
  width: number
  fontName: string
}

const isTextItem = (item: unknown): item is TextItemLike =>
  typeof item === 'object' && item !== null && 'str' in item && 'transform' in item

const MIN_TEXT_CHARS = 30

export function createPdfExtractor(loadPdfjs: () => Promise<PdfjsLike> = loadBrowserPdfjs) {
  const extractor: Extractor = {
    kind: 'pdf',
    extract: async (data) => {
      const pdfjs = await loadPdfjs()
      // verbosity 0: errors only (text extraction does not need font data).
      const task = pdfjs.getDocument({
        data: new Uint8Array(data),
        isEvalSupported: false,
        verbosity: 0,
      })
      try {
        const doc = await task.promise
        const pages: PdfPage[] = []
        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n)
          const content = await page.getTextContent()
          pages.push({
            width: page.getViewport({ scale: 1 }).width,
            runs: content.items.filter(isTextItem).map((item) => {
              const [a = 0, b = 0, , , x = 0, y = 0] = item.transform
              return {
                str: item.str,
                x,
                y,
                width: item.width,
                fontSize: Math.hypot(a, b),
                fontName: item.fontName,
              }
            }),
          })
        }
        const chars = pages.reduce(
          (sum, p) => sum + p.runs.reduce((s, r) => s + r.str.trim().length, 0),
          0,
        )
        if (chars < MIN_TEXT_CHARS) {
          return {
            source: 'pdf',
            lines: [],
            warnings: [
              'This PDF has no selectable text (it may be a scanned image). Paste the text instead.',
            ],
          }
        }
        return { source: 'pdf', lines: pdfPagesToLines(pages), warnings: [] }
      } finally {
        await task.destroy()
      }
    },
  }
  return extractor
}
