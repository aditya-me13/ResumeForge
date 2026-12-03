import { describe, expect, it } from 'vitest'
import type { Result } from '../shared/lib'
import { FIXED_NOW } from './testing/fixtures'
import { SAMPLE_MASTER } from './sampleMaster'
import type { ResumeVariant } from './types'
import {
  addVariantToWorkspace,
  removeVariantFromWorkspace,
  CURRENT_SCHEMA_VERSION,
  createEmptyWorkspace,
  createSampleWorkspace,
  createWorkspaceFromMaster,
  isSampleWorkspace,
  parseWorkspace,
} from './workspace'

const roundTrip = (value: unknown): unknown => JSON.parse(JSON.stringify(value))

function unwrap<T, E>(result: Result<T, E>): T {
  if (!result.ok) throw new Error(`Expected ok, got ${JSON.stringify(result.error)}`)
  return result.value
}

function unwrapErr<T, E>(result: Result<T, E>): E {
  if (result.ok) throw new Error('Expected an error result')
  return result.error
}

describe('parseWorkspace', () => {
  it('accepts a valid workspace after a JSON round trip', () => {
    const workspace = createSampleWorkspace(FIXED_NOW)
    expect(unwrap(parseWorkspace(roundTrip(workspace)))).toEqual(workspace)
  })

  it.each([null, 'text', 42, []])('rejects non-object input %j', (input) => {
    const result = parseWorkspace(input)
    expect(unwrapErr(result).code).toBe('not-an-object')
  })

  it('rejects data without a schema version', () => {
    const result = parseWorkspace({ master: {}, variants: [] })
    expect(unwrapErr(result).code).toBe('missing-version')
  })

  it('rejects data from a newer app version', () => {
    const result = parseWorkspace({ ...createEmptyWorkspace(), schemaVersion: 99 })
    expect(unwrapErr(result).code).toBe('newer-version')
  })

  it('reports field paths for invalid data', () => {
    const broken = roundTrip(createSampleWorkspace(FIXED_NOW)) as {
      master: { sections: { type: string }[] }
    }
    const first = broken.master.sections[0]
    if (first) first.type = 'not-a-type'

    const error = unwrapErr(parseWorkspace(broken))
    expect(error.code).toBe('invalid')
    expect(error.issues?.[0]).toMatch(/^master\.sections\.0\.type/)
  })

  it('runs migrations in order up to the current version', () => {
    const current = createSampleWorkspace(FIXED_NOW)
    const legacy = { ...(roundTrip(current) as object), schemaVersion: 1, legacyField: true }
    const calls: number[] = []

    const result = parseWorkspace(legacy, {
      currentVersion: 3,
      migrations: {
        1: (d) => (calls.push(1), d),
        2: (d) => {
          calls.push(2)
          const { legacyField: _dropped, ...rest } = d
          return rest
        },
      },
    })

    expect(calls).toEqual([1, 2])
    expect(unwrap(result).schemaVersion).toBe(3)
  })

  it('fails when a migration step is missing', () => {
    const result = parseWorkspace(createEmptyWorkspace(), { currentVersion: 2, migrations: {} })
    expect(unwrapErr(result).message).toMatch(/No migration from schema 1 to 2/)
  })

  it('repairs a dangling active variant id and dangling selections', () => {
    const workspace = roundTrip(createSampleWorkspace(FIXED_NOW)) as ReturnType<
      typeof createSampleWorkspace
    >
    workspace.activeVariantId = 'deleted-variant'
    workspace.variants[0]?.sections.push({ sectionId: 'ghost', included: true, items: [] })

    const repaired = unwrap(parseWorkspace(workspace))
    expect(repaired.activeVariantId).toBe('sample-balanced')
    expect(repaired.variants[0]?.sections.map((s) => s.sectionId)).not.toContain('ghost')
  })
})

describe('workspace factories', () => {
  it('creates an empty workspace at the current schema version', () => {
    expect(createEmptyWorkspace()).toEqual({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      master: { profile: { name: '', links: [] }, sections: [] },
      variants: [],
    })
  })

  it('creates a sample workspace with three tone variants', () => {
    const workspace = createSampleWorkspace(FIXED_NOW)
    expect(workspace.variants.map((v) => v.tone)).toEqual(['neutral', 'finance', 'tech'])
    expect(workspace.activeVariantId).toBe('sample-balanced')
  })
})

describe('createWorkspaceFromMaster', () => {
  it('wraps a master with one active general version', () => {
    const workspace = createWorkspaceFromMaster(SAMPLE_MASTER, FIXED_NOW)
    expect(workspace.variants).toHaveLength(1)
    expect(workspace.variants[0]).toMatchObject({ name: 'General', tone: 'neutral' })
    expect(workspace.activeVariantId).toBe(workspace.variants[0]?.id)
    expect(unwrap(parseWorkspace(roundTrip(workspace)))).toEqual(workspace)
  })

  it('is not mistaken for the sample workspace', () => {
    expect(isSampleWorkspace(createWorkspaceFromMaster(SAMPLE_MASTER))).toBe(false)
    expect(isSampleWorkspace(createSampleWorkspace())).toBe(true)
  })
})

describe('adding and removing versions', () => {
  it('adds a version and activates it', () => {
    const workspace = createSampleWorkspace(FIXED_NOW)
    const extra = { ...workspace.variants[0], id: 'v-new', name: 'Consulting' } as ResumeVariant
    const next = addVariantToWorkspace(workspace, extra)
    expect(next.variants).toHaveLength(4)
    expect(next.activeVariantId).toBe('v-new')
  })

  it('removes a version and activates its neighbour', () => {
    const workspace = { ...createSampleWorkspace(FIXED_NOW), activeVariantId: 'sample-tech' }
    const next = removeVariantFromWorkspace(workspace, 'sample-tech')
    expect(next.variants.map((v) => v.id)).toEqual(['sample-balanced', 'sample-finance'])
    expect(next.activeVariantId).toBe('sample-finance')
  })

  it('keeps the active version when removing another', () => {
    const workspace = createSampleWorkspace(FIXED_NOW)
    expect(removeVariantFromWorkspace(workspace, 'sample-tech').activeVariantId).toBe(
      'sample-balanced',
    )
  })

  it('never removes the last version or unknown ids', () => {
    const single = createWorkspaceFromMaster(SAMPLE_MASTER, FIXED_NOW)
    expect(removeVariantFromWorkspace(single, single.variants[0]?.id ?? '')).toBe(single)
    const workspace = createSampleWorkspace(FIXED_NOW)
    expect(removeVariantFromWorkspace(workspace, 'nope')).toBe(workspace)
  })
})

describe('styles in stored data', () => {
  it('loads versions saved before styles existed with the default style', () => {
    const old = roundTrip(createSampleWorkspace(FIXED_NOW)) as { variants: { style?: unknown }[] }
    for (const v of old.variants) delete v.style
    const workspace = unwrap(parseWorkspace(old))
    expect(workspace.variants.every((v) => v.style.theme === 'classic')).toBe(true)
  })

  it('replaces unknown style values without rejecting the workspace', () => {
    const data = roundTrip(createSampleWorkspace(FIXED_NOW)) as {
      variants: { style: Record<string, unknown>; sections: { column?: unknown }[] }[]
    }
    const first = data.variants[0]
    if (first) {
      first.style = { ...first.style, theme: 'neon', fontScale: 9 }
      const section = first.sections[0]
      if (section) section.column = 'floating'
    }
    const workspace = unwrap(parseWorkspace(data))
    expect(workspace.variants[0]?.style).toMatchObject({ theme: 'classic', fontScale: 1.15 })
    expect(workspace.variants[0]?.sections[0]?.column).toBeUndefined()
  })

  it('starts the sample versions from their sector presets', () => {
    const workspace = createSampleWorkspace(FIXED_NOW)
    const themes = Object.fromEntries(workspace.variants.map((v) => [v.tone, v.style.theme]))
    expect(themes).toEqual({ neutral: 'classic', finance: 'classic', tech: 'modern' })
  })
})
