import type { MasterResume } from '../../../domain'
import { createId } from '../../../shared/lib'
import type { RawLine } from '../model'
import { buildMaster } from './build'
import { classifyLines, LOW_CONFIDENCE, type ClassifiedLine, type LineOverrides } from './classify'

export {
  LINE_KINDS,
  LINE_KIND_LABELS,
  LOW_CONFIDENCE,
  type ClassifiedLine,
  type LineKind,
  type LineOverrides,
} from './classify'

export interface StructureResult {
  lines: ClassifiedLine[]
  master: MasterResume
  lowConfidenceCount: number
}

/** Raw lines (+ user corrections) -> classified lines and a draft master resume. */
export function structureResume(
  lines: RawLine[],
  overrides: LineOverrides = {},
  idFactory: () => string = createId,
): StructureResult {
  const classified = classifyLines(lines, overrides)
  return {
    lines: classified,
    master: buildMaster(classified, idFactory),
    lowConfidenceCount: classified.filter((l) => l.confidence < LOW_CONFIDENCE).length,
  }
}
