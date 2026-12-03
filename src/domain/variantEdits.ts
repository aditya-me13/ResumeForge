import type { Id, ResumeVariant } from './types'

/** Pure edit operations on a variant. Each returns a new variant and leaves the input untouched. */

/** Moves an element within an array; out-of-range indexes return the array unchanged. */
export function moveInArray<T>(list: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
    return [...list]
  }
  const next = [...list]
  const [moved] = next.splice(from, 1)
  if (moved !== undefined) next.splice(to, 0, moved)
  return next
}

export function setSectionIncluded(
  variant: ResumeVariant,
  sectionId: Id,
  included: boolean,
): ResumeVariant {
  return {
    ...variant,
    sections: variant.sections.map((s) => (s.sectionId === sectionId ? { ...s, included } : s)),
  }
}

export function moveSection(variant: ResumeVariant, sectionId: Id, toIndex: number): ResumeVariant {
  const from = variant.sections.findIndex((s) => s.sectionId === sectionId)
  return { ...variant, sections: moveInArray(variant.sections, from, toIndex) }
}

export function renameVariant(variant: ResumeVariant, name: string): ResumeVariant {
  const trimmed = name.trim()
  return trimmed ? { ...variant, name: trimmed } : variant
}
