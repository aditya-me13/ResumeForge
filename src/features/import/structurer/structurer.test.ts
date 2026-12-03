import { describe, expect, it } from 'vitest'
import type { MasterResume } from '../../../domain'
import { textToDocument } from '../extractors/text'
import type { RawLine } from '../model'
import { structureResume, type LineKind } from '.'

let counter = 0
const ids = () => `id-${++counter}`

/** Drops ids so expectations focus on structure. */
const outline = (master: MasterResume) => ({
  profile: {
    ...master.profile,
    links: master.profile.links.map(({ label, url }) => ({ label, url })),
  },
  sections: master.sections.map((s) => ({
    type: s.type,
    title: s.title,
    items: s.items.map((i) => ({
      heading: i.heading,
      ...(i.subheading ? { subheading: i.subheading } : {}),
      ...(i.dates ? { dates: i.dates } : {}),
      ...(i.location ? { location: i.location } : {}),
      bullets: i.bullets.map((b) => b.phrasings[0]?.text),
    })),
  })),
})

const fromText = (text: string, overrides = {}) =>
  structureResume(textToDocument(text).lines, overrides, ids)

const PLAIN_RESUME = `
JANE DOE
Product Engineer
jane.doe@mail.com | +1 (555) 010-0199 | Austin, TX | linkedin.com/in/janedoe

SUMMARY
Engineer with 6 years of experience building data products.
Focused on reliability and developer experience.

WORK EXPERIENCE
Senior Engineer | Globex | Jan 2021 – Present
Austin, TX
• Led migration of 40 services to Kubernetes, cutting deploy time by 70%
• Built an internal analytics platform used by 300 engineers across
  product and finance teams
Software Engineer at Initech
Jun 2018 – Dec 2020
- Shipped billing features processing $2M monthly

EDUCATION
B.S. Computer Science, State University, 2018

SKILLS
Languages: TypeScript, Python, Go
Tools: Docker, Terraform
`

describe('structureResume on a plain-text resume', () => {
  const result = fromText(PLAIN_RESUME)

  it('builds the full master resume', () => {
    expect(outline(result.master)).toEqual({
      profile: {
        name: 'JANE DOE',
        headline: 'Product Engineer',
        email: 'jane.doe@mail.com',
        phone: '+1 (555) 010-0199',
        location: 'Austin, TX',
        links: [{ label: 'LinkedIn', url: 'https://linkedin.com/in/janedoe' }],
      },
      sections: [
        {
          type: 'summary',
          title: 'Summary',
          items: [
            {
              heading: '',
              bullets: [
                'Engineer with 6 years of experience building data products. Focused on reliability and developer experience.',
              ],
            },
          ],
        },
        {
          type: 'experience',
          title: 'Work Experience',
          items: [
            {
              heading: 'Senior Engineer',
              subheading: 'Globex',
              dates: 'Jan 2021 – Present',
              location: 'Austin, TX',
              bullets: [
                'Led migration of 40 services to Kubernetes, cutting deploy time by 70%',
                'Built an internal analytics platform used by 300 engineers across product and finance teams',
              ],
            },
            {
              heading: 'Software Engineer',
              subheading: 'Initech',
              dates: 'Jun 2018 – Dec 2020',
              bullets: ['Shipped billing features processing $2M monthly'],
            },
          ],
        },
        {
          type: 'education',
          title: 'Education',
          items: [
            {
              heading: 'B.S. Computer Science',
              subheading: 'State University',
              dates: '2018',
              bullets: [],
            },
          ],
        },
        {
          type: 'skills',
          title: 'Skills',
          items: [
            { heading: 'Languages', bullets: ['TypeScript, Python, Go'] },
            { heading: 'Tools', bullets: ['Docker, Terraform'] },
          ],
        },
      ],
    })
  })

  it('has confident classifications for a well-formed resume', () => {
    expect(result.lowConfidenceCount).toBe(0)
  })
})

describe('structureResume with style signals', () => {
  it('uses bold, list flags and font sizes from rich formats', () => {
    const lines: RawLine[] = [
      { text: 'Sam Lee', fontSize: 20, bold: true },
      { text: 'sam@lee.dev', fontSize: 10 },
      { text: 'Projects', fontSize: 13, bold: true, styleHint: 'heading' },
      { text: 'Open Source Forecasting Library', fontSize: 10, bold: true },
      { text: 'Hierarchical forecasting with 300+ stars', fontSize: 10, isListItem: true },
      { text: 'Volunteering', fontSize: 13, bold: true },
      { text: 'Mentor, Code Club', fontSize: 10, bold: true },
      { text: 'Taught weekly sessions to 20 students', fontSize: 10, isListItem: true },
    ]
    const { master, lines: classified } = structureResume(lines, {}, ids)
    expect(classified.map((l) => l.kind)).toEqual([
      'name',
      'contact',
      'section',
      'entry',
      'bullet',
      'section',
      'entry',
      'bullet',
    ])
    expect(outline(master).sections.map((s) => [s.type, s.title])).toEqual([
      ['projects', 'Projects'],
      ['custom', 'Volunteering'],
    ])
  })
})

describe('user corrections', () => {
  const text = 'Alex Kim\nalex@kim.io\nEXPERIENCE\nAcme\nDid a thing that matters'

  it('re-structures with an override and marks it as certain', () => {
    const before = fromText(text)
    expect(before.lines[4]?.kind).toBe('entry')

    const overrides: Partial<Record<number, LineKind>> = { 4: 'bullet' }
    const after = fromText(text, overrides)
    expect(after.lines[4]).toMatchObject({ kind: 'bullet', confidence: 1, overridden: true })
    expect(outline(after.master).sections[0]?.items[0]).toEqual({
      heading: 'Acme',
      bullets: ['Did a thing that matters'],
    })
  })

  it('drops ignored lines', () => {
    const { master } = fromText(text, { 1: 'ignore' })
    expect(master.profile.email).toBeUndefined()
  })
})

describe('resumes without headings', () => {
  it('flags uncertain lines and keeps all text', () => {
    const result = fromText('Pat Q\nI build things.\nSome more context about me here.')
    expect(result.lowConfidenceCount).toBeGreaterThan(0)
    const allText = JSON.stringify(result.master)
    expect(allText).toContain('Some more context about me here.')
  })
})
