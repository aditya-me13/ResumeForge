import { err, ok, type Result } from '../../../shared/lib'
import type { Extractor, RawDocument, SourceKind } from '../model'

export const MAX_FILE_BYTES = 15 * 1024 * 1024

export const ACCEPTED_FILE_TYPES = '.pdf,.docx,.pptx,.txt,.md'

/** Heavy parsers load on demand so they are not in the initial bundle. */
const LOADERS: Record<SourceKind, () => Promise<Extractor>> = {
  pdf: () => import('./pdf').then((m) => m.createPdfExtractor()),
  docx: () => import('./docx').then((m) => m.docxExtractor),
  pptx: () => import('./pptx').then((m) => m.pptxExtractor),
  text: () => import('./text').then((m) => m.textExtractor),
}

export function detectSourceKind(fileName: string): SourceKind | 'legacy-office' | undefined {
  const ext = /\.([a-z0-9]+)$/i.exec(fileName)?.[1]?.toLowerCase()
  switch (ext) {
    case 'pdf':
      return 'pdf'
    case 'docx':
      return 'docx'
    case 'pptx':
      return 'pptx'
    case 'txt':
    case 'md':
      return 'text'
    case 'doc':
    case 'ppt':
      return 'legacy-office'
    default:
      return undefined
  }
}

interface FileLike {
  name: string
  size: number
  arrayBuffer(): Promise<ArrayBuffer>
}

/** Reads a resume file into raw lines, with user-facing error messages. */
export async function extractFile(
  file: FileLike,
  loaders: Record<SourceKind, () => Promise<Extractor>> = LOADERS,
): Promise<Result<RawDocument, string>> {
  const kind = detectSourceKind(file.name)
  if (kind === 'legacy-office') {
    return err('Old .doc/.ppt files are not supported. Save it as .docx, .pptx or PDF and retry.')
  }
  if (!kind) return err('Unsupported file type. Use PDF, DOCX, PPTX or plain text.')
  if (file.size > MAX_FILE_BYTES) return err('This file is larger than 15 MB.')

  try {
    const extractor = await loaders[kind]()
    const doc = await extractor.extract(await file.arrayBuffer())
    if (doc.lines.length === 0 && doc.warnings.length === 0) {
      return err('No text was found in this file.')
    }
    return ok(doc)
  } catch (error) {
    const name = error instanceof Error ? error.name : ''
    if (name === 'PasswordException') {
      return err('This PDF is password-protected. Remove the password and try again.')
    }
    return err('This file could not be read. It may be damaged or in an unexpected format.')
  }
}
