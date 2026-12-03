import {
  moveSection,
  moveVariantBullet,
  moveVariantItem,
  type Id,
  type ResumeVariant,
} from '../../domain'

export type DragKind = 'section' | 'item' | 'bullet'

/** What a draggable element is and which list it belongs to. */
export interface DragRef {
  kind: DragKind
  id: Id
  parentId: Id
}

export const dragId = (ref: Pick<DragRef, 'kind' | 'id'>) => `${ref.kind}:${ref.id}`

const isDragRef = (value: unknown): value is DragRef =>
  typeof value === 'object' &&
  value !== null &&
  'kind' in value &&
  'id' in value &&
  'parentId' in value

/**
 * Applies a drop to the version's order. Only moves within the same list are allowed (a bullet
 * stays in its entry, an entry in its section); anything else leaves the version unchanged.
 */
export function reorderFromDrop(
  variant: ResumeVariant,
  active: unknown,
  over: unknown,
): ResumeVariant {
  if (!isDragRef(active) || !isDragRef(over)) return variant
  if (active.kind !== over.kind || active.parentId !== over.parentId || active.id === over.id) {
    return variant
  }

  switch (active.kind) {
    case 'section': {
      const to = variant.sections.findIndex((s) => s.sectionId === over.id)
      return to === -1 ? variant : moveSection(variant, active.id, to)
    }
    case 'item': {
      const section = variant.sections.find((s) => s.sectionId === active.parentId)
      const to = section?.items.findIndex((i) => i.itemId === over.id) ?? -1
      return to === -1 ? variant : moveVariantItem(variant, active.id, to)
    }
    case 'bullet': {
      const item = variant.sections
        .flatMap((s) => s.items)
        .find((i) => i.itemId === active.parentId)
      const to = item?.bullets.findIndex((b) => b.bulletId === over.id) ?? -1
      return to === -1 ? variant : moveVariantBullet(variant, active.id, to)
    }
  }
}
