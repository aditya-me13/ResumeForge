/**
 * Core domain model.
 *
 * A MasterResume is the single content library. A ResumeVariant is a lightweight view over it:
 * which sections, items and bullets are included, in what order, which phrasing of each bullet,
 * and any variant-only text overrides. Editing the master flows into every variant automatically.
 */

import type { Column, VariantStyle } from './style'

export type Id = string

export const TONES = ['neutral', 'finance', 'tech', 'consulting', 'academic'] as const
export type Tone = (typeof TONES)[number]

export const SECTION_TYPES = [
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'awards',
  'publications',
  'custom',
] as const
export type SectionType = (typeof SECTION_TYPES)[number]

export interface ProfileLink {
  id: Id
  label: string
  url: string
}

export interface Profile {
  name: string
  headline?: string | undefined
  email?: string | undefined
  phone?: string | undefined
  location?: string | undefined
  links: ProfileLink[]
}

/** One way of wording a bullet. A bullet can carry several phrasings, e.g. one per tone. */
export interface BulletPhrasing {
  id: Id
  text: string
  tone?: Tone | undefined
}

export interface Bullet {
  id: Id
  /** Always at least one phrasing; the first is the default. */
  phrasings: BulletPhrasing[]
  tags: string[]
}

/** A role, degree, project, skill group, etc. */
export interface Item {
  id: Id
  heading: string
  subheading?: string | undefined
  /** Free text as written on the resume, e.g. "Jan 2022 – Present". */
  dates?: string | undefined
  location?: string | undefined
  bullets: Bullet[]
  tags: string[]
}

export interface Section {
  id: Id
  type: SectionType
  title: string
  items: Item[]
}

export interface MasterResume {
  profile: Profile
  sections: Section[]
}

// ---- Variant (a view over the master) ----

export interface BulletSelection {
  bulletId: Id
  included: boolean
  /** Which master phrasing to use; falls back to the bullet's first phrasing. */
  phrasingId?: Id | undefined
  /** Variant-only text that replaces the phrasing (a "detached" bullet). */
  overrideText?: string | undefined
}

export interface ItemSelection {
  itemId: Id
  included: boolean
  /** Ordered: array order is display order. */
  bullets: BulletSelection[]
}

export interface SectionSelection {
  sectionId: Id
  included: boolean
  titleOverride?: string | undefined
  /** Column in the two-column layout; when unset, a default based on the section type is used. */
  column?: Column | undefined
  /** Ordered: array order is display order. */
  items: ItemSelection[]
}

export interface ResumeVariant {
  id: Id
  name: string
  tone: Tone
  /** Look and layout of this version. */
  style: VariantStyle
  /** Ordered: array order is display order. */
  sections: SectionSelection[]
  createdAt: string
  updatedAt: string
}

// ---- Workspace (everything a user has; the unit of persistence and backup) ----

export interface Workspace {
  schemaVersion: number
  master: MasterResume
  variants: ResumeVariant[]
  activeVariantId?: Id | undefined
}

// ---- Resolved output (what renderers consume: the canvas and the PDF) ----

export interface ResolvedBullet {
  id: Id
  text: string
  isOverridden: boolean
  /** The master wording shown (when not overridden). */
  phrasingId?: Id | undefined
}

export interface ResolvedItem {
  id: Id
  heading: string
  subheading?: string | undefined
  dates?: string | undefined
  location?: string | undefined
  bullets: ResolvedBullet[]
}

export interface ResolvedSection {
  id: Id
  type: SectionType
  title: string
  /** Where the section goes in the two-column layout (ignored in the single-column layout). */
  column: Column
  items: ResolvedItem[]
}

export interface ResolvedResume {
  variantId: Id
  variantName: string
  tone: Tone
  style: VariantStyle
  profile: Profile
  sections: ResolvedSection[]
}
