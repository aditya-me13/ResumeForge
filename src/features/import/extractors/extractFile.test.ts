import { describe, expect, it } from 'vitest'
import type { Extractor, SourceKind } from '../model'
import { detectSourceKind, extractFile, MAX_FILE_BYTES } from '.'
import { textExtractor } from './text'

const file = (name: string, content = 'Jane Doe\nEngineer', size?: number) => {
  const bytes = new TextEncoder().encode(content)
  return { name, size: size ?? bytes.length, arrayBuffer: () => Promise.resolve(bytes.buffer) }
}

const failing = (error: Error): Extractor => ({
  kind: 'pdf',
  extract: () => Promise.reject(error),
})

const loaders = (pdf: Extractor): Record<SourceKind, () => Promise<Extractor>> => ({
  pdf: () => Promise.resolve(pdf),
  docx: () => Promise.resolve(pdf),
  pptx: () => Promise.resolve(pdf),
  text: () => Promise.resolve(textExtractor),
})

describe('detectSourceKind', () => {
  it.each([
    ['Resume.PDF', 'pdf'],
    ['cv.docx', 'docx'],
    ['cv.pptx', 'pptx'],
    ['cv.txt', 'text'],
    ['cv.md', 'text'],
    ['cv.doc', 'legacy-office'],
    ['cv.pages', undefined],
  ])('%s -> %s', (name, kind) => {
    expect(detectSourceKind(name)).toBe(kind)
  })
})

describe('extractFile', () => {
  it('extracts a supported file', async () => {
    const result = await extractFile(file('cv.txt'))
    expect(result).toMatchObject({ ok: true, value: { source: 'text' } })
  })

  it.each([
    ['cv.doc', /Old \.doc/],
    ['cv.pages', /Unsupported file type/],
  ])('rejects %s with a helpful message', async (name, message) => {
    const result = await extractFile(file(name))
    expect(result.ok || result.error).toMatch(message)
  })

  it('rejects files over the size limit', async () => {
    const result = await extractFile(file('cv.txt', 'x', MAX_FILE_BYTES + 1))
    expect(result.ok || result.error).toMatch(/larger than 15 MB/)
  })

  it('reports empty files', async () => {
    const result = await extractFile(file('cv.txt', '   \n  '))
    expect(result.ok || result.error).toMatch(/No text was found/)
  })

  it('explains password-protected PDFs', async () => {
    const error = Object.assign(new Error('locked'), { name: 'PasswordException' })
    const result = await extractFile(file('cv.pdf'), loaders(failing(error)))
    expect(result.ok || result.error).toMatch(/password-protected/)
  })

  it('hides internal errors behind a friendly message', async () => {
    const result = await extractFile(file('cv.pdf'), loaders(failing(new Error('boom'))))
    expect(result.ok || result.error).toMatch(/could not be read/)
  })
})
