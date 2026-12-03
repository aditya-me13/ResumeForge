/** Formats the importer understands. */
export type SourceKind = 'pdf' | 'docx' | 'pptx' | 'text'

/**
 * One line of text as found in the source file, with the style signals the structurer uses.
 * Extractors only report what the file says; they never decide what a line means.
 */
export interface RawLine {
  text: string
  bold?: boolean | undefined
  /** In points, when the format provides it. */
  fontSize?: number | undefined
  /** True when the source marks the line as a list item (Word lists, PowerPoint bullets). */
  isListItem?: boolean | undefined
  listLevel?: number | undefined
  /** Paragraph style signals, e.g. Word "Title"/"Heading 1". */
  styleHint?: 'title' | 'heading' | undefined
  page?: number | undefined
}

export interface RawDocument {
  source: SourceKind
  lines: RawLine[]
  warnings: string[]
}

export interface Extractor {
  kind: SourceKind
  extract(data: ArrayBuffer): Promise<RawDocument>
}

/** Normalizes whitespace and drops empty lines. */
export function cleanLines(lines: RawLine[]): RawLine[] {
  return lines
    .map((line) => ({ ...line, text: line.text.replace(/[ \s]+/g, ' ').trim() }))
    .filter((line) => line.text.length > 0)
}
