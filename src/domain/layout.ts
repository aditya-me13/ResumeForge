import { normalizeStyle, type Column, type VariantStyle } from './style'
import type { Id, ResumeVariant, SectionSelection, SectionType } from './types'

/** Section types that go to the sidebar by default in the two-column layout. */
const SIDEBAR_TYPES: ReadonlySet<SectionType> = new Set([
  'skills',
  'education',
  'certifications',
  'awards',
])

export const defaultColumn = (type: SectionType): Column =>
  SIDEBAR_TYPES.has(type) ? 'side' : 'main'

/** The column a section is shown in: the version's own choice, else the default for its type. */
export const sectionColumn = (selection: SectionSelection, type: SectionType): Column =>
  selection.column ?? defaultColumn(type)

export function setSectionColumn(
  variant: ResumeVariant,
  sectionId: Id,
  column: Column,
): ResumeVariant {
  return {
    ...variant,
    sections: variant.sections.map((s) => (s.sectionId === sectionId ? { ...s, column } : s)),
  }
}

/** Changes part of a version's style; invalid values are replaced by defaults. */
export function setVariantStyle(
  variant: ResumeVariant,
  patch: Partial<VariantStyle>,
): ResumeVariant {
  return { ...variant, style: normalizeStyle({ ...variant.style, ...patch }) }
}
