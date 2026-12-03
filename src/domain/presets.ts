import { DEFAULT_STYLE, normalizeStyle, type VariantStyle } from './style'
import type { MasterResume, ResumeVariant, SectionType, Tone } from './types'
import { syncVariant } from './variant'

/** A starting point for a sector: tone of the wordings, a look, and the usual section order. */
export interface SectorPreset {
  id: Tone
  label: string
  description: string
  style: VariantStyle
  /** Section types in the order this sector expects; other sections follow in their current order. */
  sectionOrder: SectionType[]
}

const preset = (
  id: Tone,
  label: string,
  description: string,
  style: Partial<VariantStyle>,
  sectionOrder: SectionType[],
): SectorPreset => ({
  id,
  label,
  description,
  style: normalizeStyle({ ...DEFAULT_STYLE, ...style }),
  sectionOrder,
})

export const PRESETS: Record<Tone, SectorPreset> = {
  neutral: preset(
    'neutral',
    'Balanced',
    'Classic look; experience first',
    { theme: 'classic', accent: '#1f4e79' },
    ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'awards'],
  ),
  finance: preset(
    'finance',
    'Finance',
    'Conservative serif, compact; education near the top',
    { theme: 'classic', accent: '#2f3437', density: 'compact' },
    ['summary', 'education', 'experience', 'skills', 'certifications', 'awards'],
  ),
  tech: preset(
    'tech',
    'Tech',
    'Clean sans-serif; skills and projects up front',
    { theme: 'modern', accent: '#0f6b6b' },
    ['summary', 'skills', 'experience', 'projects', 'education', 'certifications'],
  ),
  consulting: preset(
    'consulting',
    'Consulting',
    'Executive look; impact-led experience, then education',
    { theme: 'executive', accent: '#1f4e79' },
    ['summary', 'experience', 'education', 'skills', 'awards'],
  ),
  academic: preset(
    'academic',
    'Academic',
    'Classic and airy; education and publications first',
    { theme: 'classic', accent: '#7a1f2b', density: 'airy' },
    ['education', 'publications', 'experience', 'awards', 'projects', 'skills'],
  ),
}

/**
 * Orders sections by the preset's type order. Types it does not list keep their relative order
 * after the listed ones; sections of the same type keep their relative order too.
 */
function orderSections(
  master: MasterResume,
  variant: ResumeVariant,
  order: SectionType[],
): ResumeVariant {
  const typeOf = new Map(master.sections.map((s) => [s.id, s.type]))
  const rank = (sectionId: string) => {
    const type = typeOf.get(sectionId)
    const index = type ? order.indexOf(type) : -1
    return index === -1 ? order.length : index
  }
  const sections = variant.sections
    .map((s, index) => ({ s, index }))
    .sort((a, b) => rank(a.s.sectionId) - rank(b.s.sectionId) || a.index - b.index)
    .map(({ s }) => s)
  return { ...variant, sections }
}

/**
 * Applies a sector preset: tone (bullets switch to wordings in that tone where they exist), style
 * and section order. Which content is shown and any version-only text are left as they are.
 */
export function applyPreset(
  master: MasterResume,
  variant: ResumeVariant,
  presetId: Tone,
): ResumeVariant {
  const chosen = PRESETS[presetId]
  const toned = { ...variant, tone: chosen.id, style: { ...chosen.style } }
  return syncVariant(master, orderSections(master, toned, chosen.sectionOrder), {
    preferTone: true,
  })
}
