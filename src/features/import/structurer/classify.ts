import type { SectionType } from '../../../domain'
import type { RawLine } from '../model'
import {
  findDate,
  findEmails,
  findPhones,
  findUrls,
  isAllCaps,
  isLocation,
  stripBullet,
  wordCount,
  FIELD_SEPARATOR,
} from './patterns'
import { lookupSection } from './sections'

export const LINE_KINDS = [
  'name',
  'headline',
  'contact',
  'section',
  'entry',
  'bullet',
  'continuation',
  'text',
  'ignore',
] as const
export type LineKind = (typeof LINE_KINDS)[number]

export const LINE_KIND_LABELS: Record<LineKind, string> = {
  name: 'Name',
  headline: 'Headline',
  contact: 'Contact details',
  section: 'Section heading',
  entry: 'Entry heading (role, degree, project…)',
  bullet: 'Bullet point',
  continuation: 'Continues previous line',
  text: 'Text / paragraph',
  ignore: 'Ignore',
}

/** Classifications below this confidence are highlighted for review. */
export const LOW_CONFIDENCE = 0.7

export interface ClassifiedLine {
  index: number
  raw: RawLine
  /** Line text with any bullet marker removed. */
  text: string
  kind: LineKind
  confidence: number
  sectionType?: SectionType | undefined
  overridden: boolean
}

export type LineOverrides = Partial<Record<number, LineKind>>

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

const contactSignals = (text: string) =>
  findEmails(text).length +
  findPhones(text).length +
  findUrls(text).length +
  (text.split(FIELD_SEPARATOR).some((part) => isLocation(part)) && wordCount(text) <= 8 ? 1 : 0)

const endsSentence = (text: string) => /[.!?;:]$/.test(text)
const startsLowercase = (text: string) => /^[a-z(&,]/.test(text)
const isTitleLike = (text: string) => {
  const words = text.split(/\s+/).filter((w) => /[A-Za-z]/.test(w))
  if (words.length === 0 || words.length > 10) return false
  const capitalized = words.filter((w) => /^[A-Z0-9]/.test(w)).length
  return capitalized / words.length >= 0.6
}

/**
 * Labels each line with what it most likely is, using text patterns, style signals and the
 * surrounding context. User overrides always win and get full confidence.
 */
export function classifyLines(lines: RawLine[], overrides: LineOverrides = {}): ClassifiedLine[] {
  const sizes = lines.map((l) => l.fontSize).filter((s): s is number => s !== undefined)
  const bodySize = median(sizes)
  const maxEarlySize = Math.max(0, ...lines.slice(0, 3).map((l) => l.fontSize ?? 0))

  const result: ClassifiedLine[] = []
  let section: SectionType | undefined
  let seenSection = false
  let hasName = false
  let hasHeadline = false
  let prev: ClassifiedLine | undefined

  lines.forEach((raw, index) => {
    const stripped = stripBullet(raw.text)
    const hasMarker = stripped !== undefined || raw.isListItem === true
    const text = stripped ?? raw.text
    const words = wordCount(text)
    const date = findDate(text)
    const contact = contactSignals(text)
    const known = lookupSection(text)
    const larger = bodySize !== undefined && (raw.fontSize ?? 0) >= bodySize * 1.15
    const headingStyle =
      raw.styleHint === 'heading' || isAllCaps(text) || (raw.bold === true && larger)

    const decide = (): Pick<ClassifiedLine, 'kind' | 'confidence' | 'sectionType'> => {
      const override = overrides[index]
      if (override) {
        return {
          kind: override,
          confidence: 1,
          sectionType: override === 'section' ? (known ?? 'custom') : undefined,
        }
      }

      if (known && words <= 5 && !hasMarker && contact === 0) {
        return { kind: 'section', confidence: 0.95, sectionType: known }
      }

      if (!seenSection) {
        if (!hasName && contact === 0 && words <= 5 && !hasMarker && !date) {
          const prominent =
            raw.styleHint === 'title' ||
            (raw.fontSize !== undefined && raw.fontSize >= maxEarlySize)
          return { kind: 'name', confidence: prominent || index === 0 ? 0.9 : 0.6 }
        }
        if (contact > 0) return { kind: 'contact', confidence: 0.95 }
        if (hasName && !hasHeadline && words <= 15 && !hasMarker) {
          return { kind: 'headline', confidence: 0.7 }
        }
        if (headingStyle && words <= 4 && !hasMarker) {
          return { kind: 'section', confidence: 0.55, sectionType: 'custom' }
        }
        return { kind: 'text', confidence: 0.5 }
      }

      // Unknown heading: heading style, short, no date. A bold same-size line is more likely an
      // entry heading (e.g. "ACME CORP"), so bold needs a larger font or a heading style too.
      const unknownHeading =
        headingStyle &&
        !hasMarker &&
        words <= 4 &&
        !date &&
        contact === 0 &&
        (!raw.bold || larger || raw.styleHint === 'heading')
      if (unknownHeading) return { kind: 'section', confidence: 0.6, sectionType: 'custom' }

      if (hasMarker) return { kind: 'bullet', confidence: 0.95 }
      if (section === 'summary') return { kind: 'text', confidence: 0.85 }
      if (section === 'skills') return { kind: 'text', confidence: 0.8 }

      const prevKind = prev?.kind
      if (prevKind === 'bullet' || prevKind === 'continuation') {
        if (startsLowercase(text)) return { kind: 'continuation', confidence: 0.85 }
        const continues =
          !raw.bold && !date && !endsSentence(prev?.text ?? '') && !isTitleLike(text)
        if (continues) return { kind: 'continuation', confidence: 0.65 }
      }
      if (date) return { kind: 'entry', confidence: 0.9 }
      if (prevKind === 'section') return { kind: 'entry', confidence: 0.75 }
      if (prevKind === 'entry') {
        return words <= 12
          ? { kind: 'entry', confidence: 0.75 }
          : { kind: 'bullet', confidence: 0.6 }
      }
      if (raw.bold || isTitleLike(text)) return { kind: 'entry', confidence: 0.75 }
      return words > 8 ? { kind: 'bullet', confidence: 0.55 } : { kind: 'entry', confidence: 0.55 }
    }

    const decision = decide()
    const line: ClassifiedLine = {
      index,
      raw,
      text,
      ...decision,
      overridden: overrides[index] !== undefined,
    }
    result.push(line)

    if (line.kind === 'section') {
      seenSection = true
      section = line.sectionType
    }
    if (line.kind === 'name') hasName = true
    if (line.kind === 'headline') hasHeadline = true
    if (line.kind !== 'ignore') prev = line
  })

  return result
}
