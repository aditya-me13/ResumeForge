import { sectionColumn } from './layout'
import { normalizeStyle } from './style'
import type {
  Bullet,
  BulletSelection,
  Id,
  Item,
  MasterResume,
  ResolvedBullet,
  ResolvedItem,
  ResolvedResume,
  ResolvedSection,
  ResumeVariant,
} from './types'

export interface ResolveDiagnostics {
  /** Selections that point at content no longer in the master. */
  missing: { kind: 'section' | 'item' | 'bullet'; id: Id }[]
  /** Master content the variant does not reference yet (shown on the shelf). */
  unplaced: { kind: 'section' | 'item' | 'bullet'; id: Id }[]
}

export interface ResolveResult {
  resume: ResolvedResume
  diagnostics: ResolveDiagnostics
}

function resolveBullet(bullet: Bullet, selection: BulletSelection): ResolvedBullet | undefined {
  const override = selection.overrideText?.trim()
  if (override) return { id: bullet.id, text: override, isOverridden: true }

  const phrasing =
    bullet.phrasings.find((p) => p.id === selection.phrasingId) ?? bullet.phrasings[0]
  return phrasing
    ? { id: bullet.id, text: phrasing.text, isOverridden: false, phrasingId: phrasing.id }
    : undefined
}

/**
 * Builds the renderable resume for a variant. Pure: the single source of truth for both the
 * on-screen canvas and the PDF, so they can never disagree.
 *
 * Rules: variant order wins; excluded entries are skipped; text comes from the override, else the
 * chosen phrasing, else the first phrasing; sections left with no items are omitted.
 */
export function resolveVariant(master: MasterResume, variant: ResumeVariant): ResolveResult {
  const diagnostics: ResolveDiagnostics = { missing: [], unplaced: [] }
  const sectionsById = new Map(master.sections.map((s) => [s.id, s]))

  const sections: ResolvedSection[] = []
  for (const sectionSel of variant.sections) {
    const section = sectionsById.get(sectionSel.sectionId)
    if (!section) {
      diagnostics.missing.push({ kind: 'section', id: sectionSel.sectionId })
      continue
    }
    const itemsById = new Map(section.items.map((i) => [i.id, i]))
    const items: ResolvedItem[] = []

    for (const itemSel of sectionSel.items) {
      const item = itemsById.get(itemSel.itemId)
      if (!item) {
        diagnostics.missing.push({ kind: 'item', id: itemSel.itemId })
        continue
      }
      const bulletsById = new Map(item.bullets.map((b) => [b.id, b]))
      const bullets: ResolvedBullet[] = []

      for (const bulletSel of itemSel.bullets) {
        const bullet = bulletsById.get(bulletSel.bulletId)
        if (!bullet) {
          diagnostics.missing.push({ kind: 'bullet', id: bulletSel.bulletId })
          continue
        }
        if (!bulletSel.included) continue
        const resolved = resolveBullet(bullet, bulletSel)
        if (resolved) bullets.push(resolved)
      }
      collectUnplaced(
        diagnostics,
        'bullet',
        item.bullets.map((b) => b.id),
        itemSel.bullets.map((b) => b.bulletId),
      )

      if (itemSel.included) items.push(toResolvedItem(item, bullets))
    }
    collectUnplaced(
      diagnostics,
      'item',
      section.items.map((i) => i.id),
      sectionSel.items.map((i) => i.itemId),
    )

    if (sectionSel.included && items.length > 0) {
      sections.push({
        id: section.id,
        type: section.type,
        title: sectionSel.titleOverride?.trim() || section.title,
        column: sectionColumn(sectionSel, section.type),
        items,
      })
    }
  }
  collectUnplaced(
    diagnostics,
    'section',
    master.sections.map((s) => s.id),
    variant.sections.map((s) => s.sectionId),
  )

  return {
    resume: {
      variantId: variant.id,
      variantName: variant.name,
      tone: variant.tone,
      style: normalizeStyle(variant.style),
      profile: master.profile,
      sections,
    },
    diagnostics,
  }
}

function toResolvedItem(item: Item, bullets: ResolvedBullet[]): ResolvedItem {
  return {
    id: item.id,
    heading: item.heading,
    subheading: item.subheading,
    dates: item.dates,
    location: item.location,
    bullets,
  }
}

function collectUnplaced(
  diagnostics: ResolveDiagnostics,
  kind: 'section' | 'item' | 'bullet',
  masterIds: Id[],
  selectedIds: Id[],
): void {
  const selected = new Set(selectedIds)
  for (const id of masterIds) {
    if (!selected.has(id)) diagnostics.unplaced.push({ kind, id })
  }
}
