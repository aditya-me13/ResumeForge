import type { SectionType, Tone } from '../../domain'

type ItemField = 'heading' | 'subheading' | 'dates' | 'location'

/** Field labels per section type; omitted fields are hidden for that type. */
export const ITEM_FIELDS: Record<SectionType, Partial<Record<ItemField, string>>> = {
  summary: {},
  experience: { heading: 'Role', subheading: 'Company', dates: 'Dates', location: 'Location' },
  education: { heading: 'Degree', subheading: 'School', dates: 'Dates', location: 'Location' },
  projects: { heading: 'Project', subheading: 'Context', dates: 'Dates' },
  skills: { heading: 'Category' },
  certifications: { heading: 'Certification', subheading: 'Issuer', dates: 'Date' },
  awards: { heading: 'Award', subheading: 'Awarded by', dates: 'Date' },
  publications: { heading: 'Title', subheading: 'Publisher / venue', dates: 'Date' },
  custom: { heading: 'Title', subheading: 'Subtitle', dates: 'Dates', location: 'Location' },
}

export const BULLET_NOUN: Record<SectionType, string> = {
  summary: 'paragraph',
  experience: 'bullet',
  education: 'detail',
  projects: 'bullet',
  skills: 'skill list',
  certifications: 'detail',
  awards: 'detail',
  publications: 'detail',
  custom: 'bullet',
}

export const ENTRY_NOUN: Record<SectionType, string> = {
  summary: 'summary block',
  experience: 'role',
  education: 'degree',
  projects: 'project',
  skills: 'skill group',
  certifications: 'certification',
  awards: 'award',
  publications: 'publication',
  custom: 'entry',
}

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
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

export const TONE_LABELS: Record<Tone, string> = {
  neutral: 'Neutral',
  finance: 'Finance',
  tech: 'Tech',
  consulting: 'Consulting',
  academic: 'Academic',
}

/** Empty optional text becomes undefined so it is not rendered or saved as "". */
export const optional = (value: string): string | undefined => (value.trim() ? value : undefined)
