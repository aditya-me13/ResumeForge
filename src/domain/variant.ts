import { createId } from '../shared/lib'
import { DEFAULT_STYLE, type VariantStyle } from './style'
import type {
  Bullet,
  BulletSelection,
  Id,
  Item,
  ItemSelection,
  MasterResume,
  ResumeVariant,
  Section,
  SectionSelection,
  Tone,
} from './types'

/** Picks the phrasing that best matches a tone: exact tone, then neutral/untagged, then the first. */
export function pickPhrasingId(bullet: Bullet, tone: Tone): Id | undefined {
  const exact = bullet.phrasings.find((p) => p.tone === tone)
  const neutral = bullet.phrasings.find((p) => p.tone === undefined || p.tone === 'neutral')
  return (exact ?? neutral ?? bullet.phrasings[0])?.id
}

const selectBullet = (bullet: Bullet, tone: Tone, included: boolean): BulletSelection => ({
  bulletId: bullet.id,
  included,
  phrasingId: pickPhrasingId(bullet, tone),
})

const selectItem = (item: Item, tone: Tone, included: boolean): ItemSelection => ({
  itemId: item.id,
  included,
  bullets: item.bullets.map((b) => selectBullet(b, tone, included)),
})

const selectSection = (section: Section, tone: Tone, included: boolean): SectionSelection => ({
  sectionId: section.id,
  included,
  items: section.items.map((i) => selectItem(i, tone, included)),
})

export interface CreateVariantOptions {
  name: string
  tone: Tone
  id?: Id
  now?: Date
  style?: VariantStyle
}

/** Creates a variant that includes everything in the master, using tone-matched phrasings. */
export function createVariantFromMaster(
  master: MasterResume,
  { name, tone, id = createId(), now = new Date(), style = DEFAULT_STYLE }: CreateVariantOptions,
): ResumeVariant {
  const timestamp = now.toISOString()
  return {
    id,
    name,
    tone,
    style: { ...style },
    sections: master.sections.map((s) => selectSection(s, tone, true)),
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

/** Creates a copy of a variant under a new id and name (e.g. "Tech" → "Tech: Backend"). */
export function forkVariant(
  variant: ResumeVariant,
  { name, id = createId(), now = new Date() }: { name: string; id?: Id; now?: Date },
): ResumeVariant {
  const timestamp = now.toISOString()
  return { ...structuredClone(variant), id, name, createdAt: timestamp, updatedAt: timestamp }
}

export interface SyncOptions {
  /** Include content the variant has never seen (default: add it excluded, i.e. on the shelf). */
  includeNew?: boolean
  /**
   * Switch a bullet to a wording in the variant's tone when one exists and the current choice is
   * not in that tone. Variant-only override text is never touched.
   */
  preferTone?: boolean
}

/**
 * Reconciles a variant with the current master:
 * - drops selections whose section, item or bullet no longer exists in the master;
 * - appends master content the variant has never seen (excluded unless `includeNew`);
 * - optionally re-picks wordings to match the variant's tone (`preferTone`).
 * Order and choices of existing selections are preserved.
 */
export function syncVariant(
  master: MasterResume,
  variant: ResumeVariant,
  { includeNew = false, preferTone = false }: SyncOptions = {},
): ResumeVariant {
  const sectionsById = new Map(master.sections.map((s) => [s.id, s]))

  const retone = (bullet: Bullet, sel: BulletSelection): BulletSelection => {
    const chosen = bullet.phrasings.find((p) => p.id === sel.phrasingId)
    if (!chosen) return { ...sel, phrasingId: pickPhrasingId(bullet, variant.tone) }
    if (!preferTone || chosen.tone === variant.tone) return sel
    const match = bullet.phrasings.find((p) => p.tone === variant.tone)
    return match ? { ...sel, phrasingId: match.id } : sel
  }

  const syncBullets = (item: Item, selections: BulletSelection[]): BulletSelection[] => {
    const bulletsById = new Map(item.bullets.map((b) => [b.id, b]))
    const kept = selections.flatMap((sel) => {
      const bullet = bulletsById.get(sel.bulletId)
      return bullet ? [retone(bullet, sel)] : []
    })
    const seen = new Set(kept.map((sel) => sel.bulletId))
    const added = item.bullets
      .filter((b) => !seen.has(b.id))
      .map((b) => selectBullet(b, variant.tone, includeNew))
    return [...kept, ...added]
  }

  const syncItems = (section: Section, selections: ItemSelection[]): ItemSelection[] => {
    const itemsById = new Map(section.items.map((i) => [i.id, i]))
    const kept = selections.flatMap((sel) => {
      const item = itemsById.get(sel.itemId)
      return item ? [{ ...sel, bullets: syncBullets(item, sel.bullets) }] : []
    })
    const seen = new Set(kept.map((sel) => sel.itemId))
    const added = section.items
      .filter((i) => !seen.has(i.id))
      .map((i) => selectItem(i, variant.tone, includeNew))
    return [...kept, ...added]
  }

  const kept = variant.sections.flatMap((sel) => {
    const section = sectionsById.get(sel.sectionId)
    return section ? [{ ...sel, items: syncItems(section, sel.items) }] : []
  })
  const seen = new Set(kept.map((sel) => sel.sectionId))
  const added = master.sections
    .filter((s) => !seen.has(s.id))
    .map((s) => selectSection(s, variant.tone, includeNew))

  return { ...variant, sections: [...kept, ...added] }
}
