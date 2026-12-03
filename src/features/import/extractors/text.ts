import { cleanLines, type Extractor, type RawDocument } from '../model'

/** Plain text or pasted text: one line per line. Bullet markers are detected later. */
export function textToDocument(text: string): RawDocument {
  return {
    source: 'text',
    lines: cleanLines(text.split(/\r?\n/).map((line) => ({ text: line }))),
    warnings: [],
  }
}

export const textExtractor: Extractor = {
  kind: 'text',
  extract: (data) => Promise.resolve(textToDocument(new TextDecoder().decode(data))),
}
