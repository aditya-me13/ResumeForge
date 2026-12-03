import type { Id, MasterResume, ResumeVariant } from './types'

export interface ShelfEntry {
  kind: 'section' | 'item' | 'bullet'
  id: Id
  /** What to show for the entry, e.g. section title, role, bullet text. */
  label: string
  /** Where it belongs, e.g. "Experience" or "Senior Analyst". */
  context?: string | undefined
}

/**
 * Content of the master that this version hides. A hidden entry inside a hidden parent is not
 * listed separately: bringing back the parent is the first step.
 */
export function collectShelf(master: MasterResume, variant: ResumeVariant): ShelfEntry[] {
  const sections = new Map(master.sections.map((s) => [s.id, s]))
  const shelf: ShelfEntry[] = []

  for (const sectionSel of variant.sections) {
    const section = sections.get(sectionSel.sectionId)
    if (!section) continue
    if (!sectionSel.included) {
      shelf.push({ kind: 'section', id: section.id, label: section.title })
      continue
    }
    const items = new Map(section.items.map((i) => [i.id, i]))
    for (const itemSel of sectionSel.items) {
      const item = items.get(itemSel.itemId)
      if (!item) continue
      const itemLabel = item.heading || item.subheading || 'Untitled entry'
      if (!itemSel.included) {
        shelf.push({ kind: 'item', id: item.id, label: itemLabel, context: section.title })
        continue
      }
      const bullets = new Map(item.bullets.map((b) => [b.id, b]))
      for (const bulletSel of itemSel.bullets) {
        const bullet = bullets.get(bulletSel.bulletId)
        if (!bullet || bulletSel.included) continue
        const text =
          bulletSel.overrideText ??
          bullet.phrasings.find((p) => p.id === bulletSel.phrasingId)?.text ??
          bullet.phrasings[0]?.text ??
          ''
        shelf.push({
          kind: 'bullet',
          id: bullet.id,
          label: text || 'Empty bullet',
          context: item.heading || section.title,
        })
      }
    }
  }
  return shelf
}
