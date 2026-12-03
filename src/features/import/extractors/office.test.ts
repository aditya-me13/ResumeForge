import { describe, expect, it } from 'vitest'
import { docxParagraph, docxTable, makeDocx, makePptx } from '../testing/makeOffice'
import { extractDocx } from './docx'
import { extractPptx } from './pptx'
import { textToDocument } from './text'

describe('textToDocument', () => {
  it('splits lines, trims and drops blanks', () => {
    expect(textToDocument('  Jane  Doe \r\n\n• Built   things\n').lines).toEqual([
      { text: 'Jane Doe' },
      { text: '• Built things' },
    ])
  })
})

describe('extractDocx', () => {
  it('reads paragraphs with bold, size, headings and list levels', async () => {
    const docx = await makeDocx(
      [
        docxParagraph({ text: 'Jane Doe', style: 'Title', size: 20 }),
        docxParagraph({ text: 'Experience', style: 'Heading1' }),
        docxParagraph({ text: 'Engineer, Acme', bold: true }),
        docxParagraph({ text: 'Built things', list: 0 }),
        docxParagraph({ text: 'Nested detail', list: 1 }),
      ].join(''),
    )
    expect(await extractDocx(docx)).toEqual([
      expect.objectContaining({ text: 'Jane Doe', styleHint: 'title', fontSize: 20, bold: true }),
      expect.objectContaining({ text: 'Experience', styleHint: 'heading' }),
      expect.objectContaining({ text: 'Engineer, Acme', bold: true, isListItem: false }),
      expect.objectContaining({ text: 'Built things', isListItem: true, listLevel: 0 }),
      expect.objectContaining({ text: 'Nested detail', isListItem: true, listLevel: 1 }),
    ])
  })

  it('splits soft line breaks into separate lines', async () => {
    const docx = await makeDocx(docxParagraph({ text: 'jane@example.com\n+1 555 0100' }))
    expect((await extractDocx(docx)).map((l) => l.text)).toEqual([
      'jane@example.com',
      '+1 555 0100',
    ])
  })

  it('reads simple table rows as one line each', async () => {
    const docx = await makeDocx(docxTable([['Engineer', 'Acme', 'Jan 2020 – Present']]))
    expect((await extractDocx(docx)).map((l) => l.text)).toEqual([
      'Engineer | Acme | Jan 2020 – Present',
    ])
  })

  it('rejects zips that are not Word documents', async () => {
    await expect(extractDocx(await makePptx([[]]))).rejects.toThrow(/Not a Word document/)
  })
})

describe('extractPptx', () => {
  it('reads shapes top to bottom with bullets, bold and sizes', async () => {
    const pptx = await makePptx([
      [
        { x: 0, y: 2000, paragraphs: [{ text: 'Built things', bullet: true }] },
        { x: 0, y: 0, paragraphs: [{ text: 'Jane Doe', bold: true, size: 28 }] },
        { x: 0, y: 1000, paragraphs: [{ text: 'Nested', level: 1 }] },
      ],
      [{ x: 0, y: 0, paragraphs: [{ text: 'Second slide' }] }],
    ])
    expect(await extractPptx(pptx)).toEqual([
      expect.objectContaining({ text: 'Jane Doe', bold: true, fontSize: 28, page: 1 }),
      expect.objectContaining({ text: 'Nested', isListItem: true, listLevel: 1 }),
      expect.objectContaining({ text: 'Built things', isListItem: true }),
      expect.objectContaining({ text: 'Second slide', page: 2 }),
    ])
  })
})
