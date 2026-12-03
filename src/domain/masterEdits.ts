import { createId } from '../shared/lib'
import { moveInArray } from './variantEdits'
import type {
  Bullet,
  BulletPhrasing,
  Id,
  Item,
  MasterResume,
  Profile,
  ProfileLink,
  Section,
  SectionType,
  Tone,
} from './types'

/**
 * Pure edit operations on the master resume. Each returns a new master; inputs are untouched.
 * Ids are generated with `createId` unless one is passed (tests, deterministic callers).
 */

export const SECTION_TITLES: Record<SectionType, string> = {
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  awards: 'Awards',
  publications: 'Publications',
  custom: 'New section',
}

const mapSections = (master: MasterResume, fn: (s: Section) => Section): MasterResume => ({
  ...master,
  sections: master.sections.map(fn),
})

const mapItems = (master: MasterResume, fn: (i: Item) => Item): MasterResume =>
  mapSections(master, (s) => ({ ...s, items: s.items.map(fn) }))

const mapBullets = (master: MasterResume, fn: (b: Bullet) => Bullet): MasterResume =>
  mapItems(master, (i) => ({ ...i, bullets: i.bullets.map(fn) }))

const moveById = <T extends { id: Id }>(list: T[], id: Id, toIndex: number): T[] =>
  moveInArray(
    list,
    list.findIndex((x) => x.id === id),
    toIndex,
  )

// ---- Profile ----

export type ProfilePatch = Partial<Omit<Profile, 'links'>>

export function updateProfile(master: MasterResume, patch: ProfilePatch): MasterResume {
  return { ...master, profile: { ...master.profile, ...patch } }
}

export function addLink(master: MasterResume, id: Id = createId()): MasterResume {
  const link: ProfileLink = { id, label: '', url: '' }
  return { ...master, profile: { ...master.profile, links: [...master.profile.links, link] } }
}

export function updateLink(
  master: MasterResume,
  linkId: Id,
  patch: Partial<Omit<ProfileLink, 'id'>>,
): MasterResume {
  const links = master.profile.links.map((l) => (l.id === linkId ? { ...l, ...patch } : l))
  return { ...master, profile: { ...master.profile, links } }
}

export function removeLink(master: MasterResume, linkId: Id): MasterResume {
  const links = master.profile.links.filter((l) => l.id !== linkId)
  return { ...master, profile: { ...master.profile, links } }
}

// ---- Sections ----

export function addSection(
  master: MasterResume,
  type: SectionType,
  id: Id = createId(),
): MasterResume {
  const section: Section = { id, type, title: SECTION_TITLES[type], items: [] }
  return { ...master, sections: [...master.sections, section] }
}

export function updateSection(
  master: MasterResume,
  sectionId: Id,
  patch: Partial<Pick<Section, 'title' | 'type'>>,
): MasterResume {
  return mapSections(master, (s) => (s.id === sectionId ? { ...s, ...patch } : s))
}

export function removeSection(master: MasterResume, sectionId: Id): MasterResume {
  return { ...master, sections: master.sections.filter((s) => s.id !== sectionId) }
}

export function moveMasterSection(master: MasterResume, sectionId: Id, toIndex: number) {
  return { ...master, sections: moveById(master.sections, sectionId, toIndex) }
}

// ---- Items (entries) ----

export type ItemPatch = Partial<Pick<Item, 'heading' | 'subheading' | 'dates' | 'location'>>

export function addItem(master: MasterResume, sectionId: Id, id: Id = createId()): MasterResume {
  const item: Item = { id, heading: '', bullets: [], tags: [] }
  return mapSections(master, (s) => (s.id === sectionId ? { ...s, items: [...s.items, item] } : s))
}

export function updateItem(master: MasterResume, itemId: Id, patch: ItemPatch): MasterResume {
  return mapItems(master, (i) => (i.id === itemId ? { ...i, ...patch } : i))
}

export function removeItem(master: MasterResume, itemId: Id): MasterResume {
  return mapSections(master, (s) => ({ ...s, items: s.items.filter((i) => i.id !== itemId) }))
}

export function moveItem(master: MasterResume, itemId: Id, toIndex: number): MasterResume {
  return mapSections(master, (s) =>
    s.items.some((i) => i.id === itemId) ? { ...s, items: moveById(s.items, itemId, toIndex) } : s,
  )
}

// ---- Bullets and phrasings ----

export function addBullet(
  master: MasterResume,
  itemId: Id,
  text = '',
  ids: { bulletId?: Id; phrasingId?: Id } = {},
): MasterResume {
  const bullet: Bullet = {
    id: ids.bulletId ?? createId(),
    phrasings: [{ id: ids.phrasingId ?? createId(), text, tone: 'neutral' }],
    tags: [],
  }
  return mapItems(master, (i) => (i.id === itemId ? { ...i, bullets: [...i.bullets, bullet] } : i))
}

export function removeBullet(master: MasterResume, bulletId: Id): MasterResume {
  return mapItems(master, (i) => ({ ...i, bullets: i.bullets.filter((b) => b.id !== bulletId) }))
}

export function moveBullet(master: MasterResume, bulletId: Id, toIndex: number): MasterResume {
  return mapItems(master, (i) =>
    i.bullets.some((b) => b.id === bulletId)
      ? { ...i, bullets: moveById(i.bullets, bulletId, toIndex) }
      : i,
  )
}

export function addPhrasing(
  master: MasterResume,
  bulletId: Id,
  tone: Tone,
  id: Id = createId(),
): MasterResume {
  return mapBullets(master, (b) => {
    if (b.id !== bulletId) return b
    const base = b.phrasings[0]?.text ?? ''
    const phrasing: BulletPhrasing = { id, text: base, tone }
    return { ...b, phrasings: [...b.phrasings, phrasing] }
  })
}

export function updatePhrasing(
  master: MasterResume,
  bulletId: Id,
  phrasingId: Id,
  patch: Partial<Pick<BulletPhrasing, 'text' | 'tone'>>,
): MasterResume {
  return mapBullets(master, (b) =>
    b.id === bulletId
      ? { ...b, phrasings: b.phrasings.map((p) => (p.id === phrasingId ? { ...p, ...patch } : p)) }
      : b,
  )
}

/** Removes a wording; the last remaining wording of a bullet cannot be removed. */
export function removePhrasing(master: MasterResume, bulletId: Id, phrasingId: Id): MasterResume {
  return mapBullets(master, (b) =>
    b.id === bulletId && b.phrasings.length > 1
      ? { ...b, phrasings: b.phrasings.filter((p) => p.id !== phrasingId) }
      : b,
  )
}
