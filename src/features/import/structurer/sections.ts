import type { SectionType } from '../../../domain'

const DICTIONARY: Record<Exclude<SectionType, 'custom'>, string[]> = {
  summary: [
    'summary',
    'professional summary',
    'career summary',
    'executive summary',
    'profile',
    'professional profile',
    'about',
    'about me',
    'objective',
    'career objective',
    'overview',
  ],
  experience: [
    'experience',
    'work experience',
    'professional experience',
    'relevant experience',
    'employment',
    'employment history',
    'work history',
    'career history',
    'internships',
    'internship experience',
  ],
  education: [
    'education',
    'academic background',
    'academics',
    'education and training',
    'education & training',
    'qualifications',
    'academic qualifications',
  ],
  skills: [
    'skills',
    'technical skills',
    'key skills',
    'core skills',
    'core competencies',
    'competencies',
    'skills and interests',
    'skills & interests',
    'tools',
    'technologies',
    'tools and technologies',
    'tools & technologies',
    'languages',
    'skills summary',
  ],
  projects: [
    'projects',
    'personal projects',
    'key projects',
    'selected projects',
    'academic projects',
  ],
  certifications: [
    'certifications',
    'certificates',
    'licenses',
    'licenses and certifications',
    'licenses & certifications',
    'certifications and courses',
    'courses',
  ],
  awards: [
    'awards',
    'honors',
    'honours',
    'achievements',
    'accomplishments',
    'awards and honors',
    'awards & honors',
    'honors and awards',
    'honors & awards',
  ],
  publications: [
    'publications',
    'research',
    'papers',
    'presentations',
    'research and publications',
  ],
}

const CUSTOM = [
  'volunteer',
  'volunteering',
  'volunteer experience',
  'leadership',
  'leadership experience',
  'activities',
  'extracurricular activities',
  'extracurriculars',
  'interests',
  'hobbies',
  'references',
  'additional information',
  'additional',
]

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[:.]+$/, '')
    .replace(/[^a-z& ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const LOOKUP = new Map<string, SectionType>([
  ...Object.entries(DICTIONARY).flatMap(([type, names]) =>
    names.map((name) => [name, type as SectionType] as const),
  ),
  ...CUSTOM.map((name) => [name, 'custom' as SectionType] as const),
])

/** Recognises a known section heading, e.g. "WORK EXPERIENCE:" -> "experience". */
export function lookupSection(text: string): SectionType | undefined {
  return LOOKUP.get(normalize(text))
}
