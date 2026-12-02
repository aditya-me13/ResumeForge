import { SAMPLE_MASTER } from '../sampleMaster'
import type {
  BulletSelection,
  ItemSelection,
  MasterResume,
  ResumeVariant,
  SectionSelection,
  Tone,
} from '../types'
import { createVariantFromMaster } from '../variant'

export const FIXED_NOW = new Date('2026-01-01T00:00:00.000Z')

export const cloneMaster = (): MasterResume => structuredClone(SAMPLE_MASTER)

export const makeVariant = (tone: Tone = 'neutral', master = SAMPLE_MASTER): ResumeVariant =>
  createVariantFromMaster(master, {
    name: `${tone} variant`,
    tone,
    id: `v-${tone}`,
    now: FIXED_NOW,
  })

function required<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`Test fixture: ${what} not found`)
  return value
}

export const sectionSel = (v: ResumeVariant, id: string): SectionSelection =>
  required(
    v.sections.find((s) => s.sectionId === id),
    `section ${id}`,
  )

export const itemSel = (v: ResumeVariant, sectionId: string, itemId: string): ItemSelection =>
  required(
    sectionSel(v, sectionId).items.find((i) => i.itemId === itemId),
    `item ${itemId}`,
  )

export const bulletSel = (
  v: ResumeVariant,
  sectionId: string,
  itemId: string,
  bulletId: string,
): BulletSelection =>
  required(
    itemSel(v, sectionId, itemId).bullets.find((b) => b.bulletId === bulletId),
    `bullet ${bulletId}`,
  )
