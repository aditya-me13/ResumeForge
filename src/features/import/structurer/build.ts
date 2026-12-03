import type { Bullet, Item, MasterResume, Profile, Section, SectionType } from '../../../domain'
import type { ClassifiedLine } from './classify'
import {
  FIELD_SEPARATOR,
  findDate,
  findEmails,
  findPhones,
  findUrls,
  isLocation,
  toTitleCase,
} from './patterns'

const DEFAULT_TITLES: Record<SectionType, string> = {
  summary: 'Summary',
  experience: 'Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects',
  certifications: 'Certifications',
  awards: 'Awards',
  publications: 'Publications',
  custom: 'Other',
}

function linkLabel(url: string): string {
  const lower = url.toLowerCase()
  if (lower.includes('linkedin.')) return 'LinkedIn'
  if (lower.includes('github.')) return 'GitHub'
  if (lower.includes('gitlab.')) return 'GitLab'
  if (lower.includes('behance.')) return 'Behance'
  if (lower.includes('dribbble.')) return 'Dribbble'
  return 'Website'
}

const withProtocol = (url: string) => (/^https?:\/\//i.test(url) ? url : `https://${url}`)

/** Splits "Role | Company | City, ST" style text into non-empty fields. */
const fields = (text: string) =>
  text
    .split(FIELD_SEPARATOR)
    .map((p) => p.trim())
    .filter(Boolean)

/**
 * Turns classified lines into a MasterResume. Pure apart from id generation (injectable).
 */
export function buildMaster(lines: ClassifiedLine[], createId: () => string): MasterResume {
  const profile: Profile = { name: '', links: [] }
  const sections: Section[] = []
  let section: Section | undefined
  let item: Item | undefined
  let itemHeaderLines = 0

  const newBullet = (text: string): Bullet => ({
    id: createId(),
    phrasings: [{ id: createId(), text, tone: 'neutral' }],
    tags: [],
  })

  const openSection = (type: SectionType, title: string) => {
    section = { id: createId(), type, title, items: [] }
    sections.push(section)
    item = undefined
    itemHeaderLines = 0
  }

  const ensureSection = (type: SectionType) => {
    if (!section) openSection(type, DEFAULT_TITLES[type])
    return section as Section
  }

  const openItem = (heading = '') => {
    item = { id: createId(), heading, bullets: [], tags: [] }
    ensureSection('custom').items.push(item)
    itemHeaderLines = 0
    return item
  }

  const addContact = (text: string) => {
    const emails = findEmails(text)
    const phones = findPhones(text)
    const urls = findUrls(text)
    if (!profile.email && emails[0]) profile.email = emails[0]
    if (!profile.phone && phones[0]) profile.phone = phones[0]
    for (const url of urls) {
      profile.links.push({ id: createId(), label: linkLabel(url), url: withProtocol(url) })
    }
    let rest = text
    for (const found of [...emails, ...phones, ...urls]) rest = rest.replace(found, ' ')
    const location = fields(rest).find(isLocation)
    if (!profile.location && location) profile.location = location
  }

  const addHeaderLine = (text: string) => {
    const current = item && item.bullets.length === 0 && itemHeaderLines < 3 ? item : undefined
    const date = findDate(text)
    const target = current && !(date && current.dates) ? current : openItem()

    let rest = text
    if (date) {
      target.dates ??= date.value
      rest = (text.slice(0, date.index) + ' ' + text.slice(date.index + date.value.length)).trim()
      rest = rest.replace(/^[,|–—-]+|[,|–—(-]+$/g, '').trim()
    }

    let parts = fields(rest)
    const only = parts.length === 1 ? (parts[0] ?? '') : undefined
    if (only !== undefined) {
      // "Role at Company" or a single comma ("Role, Company"), unless it is a place ("Austin, TX").
      const at = /^(.+?)\s+(?:at|@)\s+(.+)$/i.exec(only)
      const comma = only.split(',')
      if (at?.[1] && at[2]) parts = [at[1].trim(), at[2].trim()]
      else if (comma.length === 2 && !isLocation(only)) parts = comma.map((p) => p.trim())
    }

    for (const part of parts) {
      if (target.heading && !target.location && isLocation(part)) {
        target.location = part
      } else if (!target.heading) {
        target.heading = part
      } else {
        target.subheading = target.subheading ? `${target.subheading}, ${part}` : part
      }
    }
    itemHeaderLines++
  }

  const appendToLastBullet = (text: string): boolean => {
    const phrasing = item?.bullets.at(-1)?.phrasings[0]
    if (!phrasing) return false
    phrasing.text = phrasing.text.endsWith('-')
      ? phrasing.text.slice(0, -1) + text
      : `${phrasing.text} ${text}`
    return true
  }

  const addSkillLine = (text: string) => {
    const category = /^([^:]{2,40}):\s*(.+)$/.exec(text)
    const target = openItem(category?.[1]?.trim() ?? '')
    target.bullets.push(newBullet((category?.[2] ?? text).trim()))
  }

  const addSummaryText = (text: string) => {
    if (section?.type !== 'summary') openSection('summary', DEFAULT_TITLES.summary)
    const target = item ?? openItem()
    if (!appendToLastBullet(text)) target.bullets.push(newBullet(text))
  }

  for (const line of lines) {
    const { text } = line
    switch (line.kind) {
      case 'ignore':
        break
      case 'name':
        if (!profile.name) {
          const [name, ...rest] = fields(text)
          profile.name = name ?? text
          if (rest.length > 0) addContact(rest.join(' | '))
        }
        break
      case 'headline':
        profile.headline ??= text
        break
      case 'contact':
        addContact(text)
        break
      case 'section': {
        const type = line.sectionType ?? 'custom'
        openSection(type, toTitleCase(text.replace(/[:]+$/, '')))
        break
      }
      case 'entry':
        if (section?.type === 'summary') addSummaryText(text)
        else if (section?.type === 'skills') addSkillLine(text)
        else addHeaderLine(text)
        break
      case 'bullet':
        if (section?.type === 'summary') addSummaryText(text)
        else if (section?.type === 'skills') addSkillLine(text)
        else (item ?? openItem()).bullets.push(newBullet(text))
        break
      case 'continuation':
        if (!appendToLastBullet(text)) (item ?? openItem()).bullets.push(newBullet(text))
        break
      case 'text':
        if (!section || section.type === 'summary') addSummaryText(text)
        else if (section.type === 'skills') addSkillLine(text)
        else if (!appendToLastBullet(text)) (item ?? openItem()).bullets.push(newBullet(text))
        break
    }
  }

  return { profile, sections: sections.filter((s) => s.items.length > 0) }
}
