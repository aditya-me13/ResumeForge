// @vitest-environment node
import { renderToBuffer } from '@react-pdf/renderer'
import { describe, expect, it } from 'vitest'
import { applyPreset, resolveVariant, SAMPLE_MASTER, setVariantStyle } from '../../domain'
import { makeVariant } from '../../domain/testing/fixtures'
import { createPdfExtractor, type PdfjsLike } from '../import/extractors/pdf'
import { structureResume } from '../import/structurer'
import { ResumeDocument } from './ResumeDocument'

const loadNodePdfjs = async () =>
  (await import('pdfjs-dist/legacy/build/pdf.mjs')) as unknown as PdfjsLike

async function renderPdf(variant = makeVariant()) {
  const { resume } = resolveVariant(SAMPLE_MASTER, variant)
  const buffer = await renderToBuffer(<ResumeDocument resume={resume} />)
  return new Uint8Array(buffer)
}

async function readText(bytes: Uint8Array) {
  const doc = await createPdfExtractor(loadNodePdfjs).extract(bytes.slice().buffer)
  return doc.lines.map((l) => l.text)
}

async function pageInfo(bytes: Uint8Array) {
  const pdfjs = await loadNodePdfjs()
  const task = pdfjs.getDocument({ data: bytes.slice(), verbosity: 0 })
  const doc = await task.promise
  const page = await doc.getPage(1)
  const info = { pages: doc.numPages, width: page.getViewport({ scale: 1 }).width }
  await task.destroy()
  return info
}

describe('ResumeDocument (real PDF)', () => {
  it('produces selectable text in reading order', async () => {
    const lines = await readText(await renderPdf())
    const text = lines.join('\n')
    expect(lines[0]).toBe('Alex Morgan')
    for (const expected of ['SUMMARY', 'EXPERIENCE', 'PROJECTS', 'EDUCATION', 'SKILLS']) {
      expect(text).toContain(expected)
    }
    expect(text.indexOf('EXPERIENCE')).toBeLessThan(text.indexOf('EDUCATION'))
    expect(text).toContain('Built a three-statement model used to evaluate 12 acquisition')
    expect(text).toMatch(/Technical: Python, SQL, dbt, Airflow, Tableau/)
  })

  it('reads back into the same structure through the importer', async () => {
    const lines = await readText(await renderPdf())
    const { master } = structureResume(
      lines.map((text, i) => ({
        text,
        fontSize: 10,
        bold: false,
        italic: false,
        x: 0,
        y: i,
        page: 1,
      })),
    )
    expect(master.profile.name).toBe('Alex Morgan')
    expect(master.profile.email).toBe('alex.morgan@example.com')
    expect(master.sections.map((s) => s.type)).toEqual(
      expect.arrayContaining(['summary', 'experience', 'education', 'skills']),
    )
  })

  it('fits the sample on one page and uses the chosen paper size', async () => {
    const a4 = await pageInfo(await renderPdf())
    const letter = await pageInfo(
      await renderPdf(setVariantStyle(makeVariant(), { paper: 'letter' })),
    )
    expect(a4).toEqual({ pages: 1, width: expect.closeTo(595.28, 0) })
    expect(letter.width).toBeCloseTo(612, 0)
  })

  it('reads the sidebar before the main column in the two-column layout', async () => {
    const variant = setVariantStyle(applyPreset(SAMPLE_MASTER, makeVariant(), 'tech'), {
      layout: 'sidebar',
    })
    const text = (await readText(await renderPdf(variant))).join('\n')
    expect(text.indexOf('SKILLS')).toBeLessThan(text.indexOf('EXPERIENCE'))
    expect(text.indexOf('EDUCATION')).toBeLessThan(text.indexOf('SUMMARY'))
  })

  it('never hyphenates words', async () => {
    const text = (
      await readText(await renderPdf(setVariantStyle(makeVariant(), { fontScale: 1.15 })))
    ).join(' ')
    expect(text).not.toMatch(/\p{L}-\s/u)
  })
})
