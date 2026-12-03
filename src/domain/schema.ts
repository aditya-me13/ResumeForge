import { z } from 'zod'
import {
  COLUMNS,
  DEFAULT_STYLE,
  DENSITIES,
  LAYOUTS,
  PAPER_SIZES,
  SIDEBAR_WIDTHS,
  THEME_IDS,
  clampFontScale,
} from './style'
import { SECTION_TYPES, TONES, type Workspace } from './types'

/** Runtime validation for data from outside the app (IndexedDB, backup files, imports). */

const id = z.string().min(1)
const optionalText = z.string().optional()

const ToneSchema = z.enum(TONES)

const ProfileSchema = z.object({
  name: z.string(),
  headline: optionalText,
  email: optionalText,
  phone: optionalText,
  location: optionalText,
  links: z.array(z.object({ id, label: z.string(), url: z.string() })),
})

const BulletSchema = z.object({
  id,
  phrasings: z
    .array(z.object({ id, text: z.string(), tone: ToneSchema.optional() }))
    .min(1, 'A bullet needs at least one phrasing'),
  tags: z.array(z.string()),
})

const ItemSchema = z.object({
  id,
  heading: z.string(),
  subheading: optionalText,
  dates: optionalText,
  location: optionalText,
  bullets: z.array(BulletSchema),
  tags: z.array(z.string()),
})

const SectionSchema = z.object({
  id,
  type: z.enum(SECTION_TYPES),
  title: z.string(),
  items: z.array(ItemSchema),
})

/**
 * Each field falls back to its default on its own, so data saved before styles existed (or with a
 * value a later version no longer offers) still loads.
 */
const StyleSchema = z
  .object({
    theme: z.enum(THEME_IDS).catch(DEFAULT_STYLE.theme),
    accent: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .catch(DEFAULT_STYLE.accent),
    density: z.enum(DENSITIES).catch(DEFAULT_STYLE.density),
    fontScale: z.number().transform(clampFontScale).catch(DEFAULT_STYLE.fontScale),
    paper: z.enum(PAPER_SIZES).catch(DEFAULT_STYLE.paper),
    layout: z.enum(LAYOUTS).catch(DEFAULT_STYLE.layout),
    sidebarWidth: z.enum(SIDEBAR_WIDTHS).catch(DEFAULT_STYLE.sidebarWidth),
  })
  .default({ ...DEFAULT_STYLE })

const VariantSchema = z.object({
  id,
  name: z.string(),
  tone: ToneSchema,
  style: StyleSchema,
  sections: z.array(
    z.object({
      sectionId: id,
      included: z.boolean(),
      titleOverride: optionalText,
      column: z.enum(COLUMNS).optional().catch(undefined),
      items: z.array(
        z.object({
          itemId: id,
          included: z.boolean(),
          bullets: z.array(
            z.object({
              bulletId: id,
              included: z.boolean(),
              phrasingId: id.optional(),
              overrideText: optionalText,
            }),
          ),
        }),
      ),
    }),
  ),
  createdAt: z.string(),
  updatedAt: z.string(),
})

export const WorkspaceSchema: z.ZodType<Workspace> = z.object({
  schemaVersion: z.number().int().positive(),
  master: z.object({ profile: ProfileSchema, sections: z.array(SectionSchema) }),
  variants: z.array(VariantSchema),
  activeVariantId: id.optional(),
})
