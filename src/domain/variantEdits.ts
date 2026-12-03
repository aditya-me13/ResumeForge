import type {
  BulletSelection,
  Id,
  ItemSelection,
  ResumeVariant,
  SectionSelection,
  Tone,
} from './types'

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

const mapItemSel = (variant: ResumeVariant, fn: (i: ItemSelection) => ItemSelection) => ({
  ...variant,
  sections: variant.sections.map((s): SectionSelection => ({ ...s, items: s.items.map(fn) })),
})

const mapBulletSel = (variant: ResumeVariant, fn: (b: BulletSelection) => BulletSelection) =>
  mapItemSel(variant, (i) => ({ ...i, bullets: i.bullets.map(fn) }))

export function setItemIncluded(variant: ResumeVariant, itemId: Id, included: boolean) {
  return mapItemSel(variant, (i) => (i.itemId === itemId ? { ...i, included } : i))
}

export function setBulletIncluded(variant: ResumeVariant, bulletId: Id, included: boolean) {
  return mapBulletSel(variant, (b) => (b.bulletId === bulletId ? { ...b, included } : b))
}

/** Moves an entry within its section (display order of this version only). */
export function moveVariantItem(variant: ResumeVariant, itemId: Id, toIndex: number) {
  return {
    ...variant,
    sections: variant.sections.map((s) => {
      const from = s.items.findIndex((i) => i.itemId === itemId)
      return from === -1 ? s : { ...s, items: moveInArray(s.items, from, toIndex) }
    }),
  }
}

/** Moves a bullet within its entry (display order of this version only). */
export function moveVariantBullet(variant: ResumeVariant, bulletId: Id, toIndex: number) {
  return mapItemSel(variant, (i) => {
    const from = i.bullets.findIndex((b) => b.bulletId === bulletId)
    return from === -1 ? i : { ...i, bullets: moveInArray(i.bullets, from, toIndex) }
  })
}

/** Chooses which master wording this version shows for a bullet. */
export function setBulletPhrasing(variant: ResumeVariant, bulletId: Id, phrasingId: Id) {
  return mapBulletSel(variant, (b) => (b.bulletId === bulletId ? { ...b, phrasingId } : b))
}

/** Sets (or with blank/undefined text, clears) this version's own text for a bullet. */
export function setBulletOverride(variant: ResumeVariant, bulletId: Id, text: string | undefined) {
  const overrideText = text?.trim() ? text.trim() : undefined
  return mapBulletSel(variant, (b) => (b.bulletId === bulletId ? { ...b, overrideText } : b))
}

export function setVariantTone(variant: ResumeVariant, tone: Tone): ResumeVariant {
  return variant.tone === tone ? variant : { ...variant, tone }
}
