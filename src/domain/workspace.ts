import { err, ok, type Result } from '../shared/lib'
import { SAMPLE_MASTER } from './sampleMaster'
import { applyPreset } from './presets'
import { WorkspaceSchema } from './schema'
import type { Id, MasterResume, ResumeVariant, Workspace } from './types'
import { createVariantFromMaster, syncVariant } from './variant'

/** Bump when the persisted shape changes, and add a migration from the previous version. */
export const CURRENT_SCHEMA_VERSION = 1

type JsonObject = Record<string, unknown>

/** Upgrades data from version N (the key) to N + 1. */
export type Migration = (data: JsonObject) => JsonObject

/** Register migrations here, keyed by the version they upgrade from. */
export const MIGRATIONS: Readonly<Record<number, Migration>> = {}

export type WorkspaceErrorCode = 'not-an-object' | 'missing-version' | 'newer-version' | 'invalid'

export interface WorkspaceError {
  code: WorkspaceErrorCode
  message: string
  issues?: string[]
}

export interface ParseOptions {
  currentVersion?: number
  migrations?: Readonly<Record<number, Migration>>
}

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * Turns untrusted stored or imported data into a valid, current Workspace:
 * checks the version, runs migrations in order, validates the shape, then reconciles every
 * variant with the master so no dangling references survive.
 */
export function parseWorkspace(
  raw: unknown,
  { currentVersion = CURRENT_SCHEMA_VERSION, migrations = MIGRATIONS }: ParseOptions = {},
): Result<Workspace, WorkspaceError> {
  if (!isObject(raw)) {
    return err({ code: 'not-an-object', message: 'This file does not contain a workspace.' })
  }

  const version = raw.schemaVersion
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return err({ code: 'missing-version', message: 'The workspace has no valid schema version.' })
  }
  if (version > currentVersion) {
    return err({
      code: 'newer-version',
      message: `This workspace was saved by a newer version of the app (schema ${version}). Please update.`,
    })
  }

  let data: JsonObject = raw
  for (let v = version; v < currentVersion; v++) {
    const migrate = migrations[v]
    if (!migrate) {
      return err({ code: 'invalid', message: `No migration from schema ${v} to ${v + 1}.` })
    }
    data = { ...migrate(data), schemaVersion: v + 1 }
  }

  const parsed = WorkspaceSchema.safeParse(data)
  if (!parsed.success) {
    return err({
      code: 'invalid',
      message: 'The workspace data is damaged or incomplete.',
      issues: parsed.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`),
    })
  }

  return ok(normalizeWorkspace(parsed.data))
}

/** Reconciles variants with the master and repairs the active variant pointer. */
export function normalizeWorkspace(workspace: Workspace): Workspace {
  const variants = workspace.variants.map((v) => syncVariant(workspace.master, v))
  const activeExists = variants.some((v) => v.id === workspace.activeVariantId)
  return {
    ...workspace,
    variants,
    activeVariantId: activeExists ? workspace.activeVariantId : variants[0]?.id,
  }
}

export const EMPTY_MASTER: MasterResume = {
  profile: { name: '', links: [] },
  sections: [],
}

/** A blank workspace for a first-time user. */
export function createEmptyWorkspace(): Workspace {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    master: structuredClone(EMPTY_MASTER),
    variants: [],
  }
}

/** A fresh workspace around a master resume (e.g. an import), with one general version. */
export function createWorkspaceFromMaster(master: MasterResume, now = new Date()): Workspace {
  const variant = createVariantFromMaster(master, { name: 'General', tone: 'neutral', now })
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    master,
    variants: [variant],
    activeVariantId: variant.id,
  }
}

export const SAMPLE_VARIANT_PREFIX = 'sample-'

/** True while the user is still looking at the built-in sample. */
export const isSampleWorkspace = (workspace: Workspace): boolean =>
  workspace.variants.some((v) => v.id.startsWith(SAMPLE_VARIANT_PREFIX))

/**
 * The fictional sample with Balanced, Finance and Tech variants, for demos and onboarding. Each
 * variant starts from the sector preset for its tone.
 */
export function createSampleWorkspace(now = new Date()): Workspace {
  const master = structuredClone(SAMPLE_MASTER)
  const presetVariants = [
    createVariantFromMaster(master, {
      name: 'Balanced',
      tone: 'neutral',
      id: `${SAMPLE_VARIANT_PREFIX}balanced`,
      now,
    }),
    createVariantFromMaster(master, {
      name: 'Finance',
      tone: 'finance',
      id: `${SAMPLE_VARIANT_PREFIX}finance`,
      now,
    }),
    createVariantFromMaster(master, {
      name: 'Tech',
      tone: 'tech',
      id: `${SAMPLE_VARIANT_PREFIX}tech`,
      now,
    }),
  ]
  const variants = presetVariants.map((v) => applyPreset(master, v, v.tone))
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    master,
    variants,
    activeVariantId: variants[0]?.id,
  }
}

/** Adds a version and makes it the active one. */
export function addVariantToWorkspace(workspace: Workspace, variant: ResumeVariant): Workspace {
  return { ...workspace, variants: [...workspace.variants, variant], activeVariantId: variant.id }
}

/** Removes a version; the last remaining version cannot be removed. */
export function removeVariantFromWorkspace(workspace: Workspace, variantId: Id): Workspace {
  if (workspace.variants.length <= 1) return workspace
  const index = workspace.variants.findIndex((v) => v.id === variantId)
  if (index === -1) return workspace
  const variants = workspace.variants.filter((v) => v.id !== variantId)
  const activeVariantId =
    workspace.activeVariantId === variantId
      ? variants[Math.min(index, variants.length - 1)]?.id
      : workspace.activeVariantId
  return { ...workspace, variants, activeVariantId }
}
