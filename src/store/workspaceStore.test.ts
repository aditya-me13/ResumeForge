import { beforeEach, describe, expect, it } from 'vitest'
import {
  addSection,
  createEmptyWorkspace,
  createSampleWorkspace,
  setSectionIncluded,
  type MasterResume,
} from '../domain'
import { FIXED_NOW } from '../domain/testing/fixtures'
import { createMemoryAdapter, type StorageAdapter } from '../shared/storage'
import {
  createWorkspaceStore,
  selectActiveVariant,
  selectCanRedo,
  selectCanUndo,
  type WorkspaceStore,
} from './workspaceStore'

const now = () => FIXED_NOW

const failingAdapter: StorageAdapter = {
  load: () => Promise.reject(new Error('blocked')),
  save: () => Promise.reject(new Error('blocked')),
  clear: () => Promise.resolve(),
}

async function readyStore(
  adapter: StorageAdapter = createMemoryAdapter(),
): Promise<WorkspaceStore> {
  const store = createWorkspaceStore({ adapter, now })
  await store.getState().hydrate()
  return store
}

const hideProjects = (store: WorkspaceStore) =>
  store
    .getState()
    .updateVariant('sample-balanced', (v) => setSectionIncluded(v, 'sec-projects', false))

const projectsIncluded = (store: WorkspaceStore) =>
  selectActiveVariant(store.getState())?.sections.find((s) => s.sectionId === 'sec-projects')
    ?.included

describe('hydrate', () => {
  it('starts with the sample workspace when nothing is saved', async () => {
    const store = await readyStore()
    expect(store.getState().status).toBe('ready')
    expect(store.getState().workspace).toEqual(createSampleWorkspace(FIXED_NOW))
  })

  it('loads a saved workspace', async () => {
    const saved = createEmptyWorkspace()
    const store = await readyStore(createMemoryAdapter(saved))
    expect(store.getState().workspace).toEqual(saved)
  })

  it('enters recovery and keeps the raw data when saved data is unreadable', async () => {
    const corrupt = { schemaVersion: 1, master: 'oops' }
    const store = await readyStore(createMemoryAdapter(corrupt))
    expect(store.getState()).toMatchObject({ status: 'recovery', rawData: corrupt })
    expect(store.getState().loadError?.code).toBe('invalid')
  })

  it('stays usable when storage is blocked', async () => {
    const store = await readyStore(failingAdapter)
    expect(store.getState().status).toBe('ready')
    expect(store.getState().storageError).toMatch(/unavailable/)
  })
})

describe('edits and history', () => {
  let store: WorkspaceStore
  beforeEach(async () => {
    store = await readyStore()
  })

  it('applies a variant update and stamps updatedAt', () => {
    hideProjects(store)
    expect(projectsIncluded(store)).toBe(false)
    expect(selectActiveVariant(store.getState())?.updatedAt).toBe(FIXED_NOW.toISOString())
    expect(selectCanUndo(store.getState())).toBe(true)
  })

  it('ignores updates that return the same variant', () => {
    store.getState().updateVariant('sample-balanced', (v) => v)
    expect(selectCanUndo(store.getState())).toBe(false)
  })

  it('undoes and redoes changes', () => {
    hideProjects(store)
    store.getState().undo()
    expect(projectsIncluded(store)).toBe(true)
    expect(selectCanRedo(store.getState())).toBe(true)

    store.getState().redo()
    expect(projectsIncluded(store)).toBe(false)
  })

  it('clears redo after a new change', () => {
    hideProjects(store)
    store.getState().undo()
    store.getState().replaceWorkspace(createEmptyWorkspace())
    expect(selectCanRedo(store.getState())).toBe(false)
  })

  it('caps history length', async () => {
    const small = createWorkspaceStore({ adapter: createMemoryAdapter(), now, historyLimit: 2 })
    await small.getState().hydrate()
    for (let i = 0; i < 5; i++) small.getState().replaceWorkspace(createEmptyWorkspace())
    expect(small.getState().past).toHaveLength(2)
  })

  it('switches the active variant without adding history', () => {
    store.getState().setActiveVariant('sample-tech')
    expect(store.getState().workspace.activeVariantId).toBe('sample-tech')
    expect(selectCanUndo(store.getState())).toBe(false)
  })

  it('ignores switching to an unknown variant', () => {
    store.getState().setActiveVariant('nope')
    expect(store.getState().workspace.activeVariantId).toBe('sample-balanced')
  })

  it('starts fresh from recovery', async () => {
    const recovering = await readyStore(createMemoryAdapter({ schemaVersion: 1 }))
    recovering.getState().startFresh()
    expect(recovering.getState()).toMatchObject({
      status: 'ready',
      loadError: undefined,
      rawData: undefined,
    })
  })
})

describe('updateMaster', () => {
  const clock = (start = FIXED_NOW.getTime()) => {
    let t = start
    return { now: () => new Date(t), tick: (ms: number) => (t += ms) }
  }

  async function storeWithClock() {
    const c = clock()
    const store = createWorkspaceStore({
      adapter: createMemoryAdapter(),
      now: c.now,
      coalesceMs: 1000,
    })
    await store.getState().hydrate()
    return { store, ...c }
  }

  const rename = (name: string) => (m: MasterResume) => ({ ...m, profile: { ...m.profile, name } })

  it('edits the master as one undoable step', async () => {
    const { store } = await storeWithClock()
    store.getState().updateMaster(rename('Sam'))
    expect(store.getState().workspace.master.profile.name).toBe('Sam')
    store.getState().undo()
    expect(store.getState().workspace.master.profile.name).toBe('Alex Morgan')
  })

  it('merges quick edits with the same key into one undo step', async () => {
    const { store, tick } = await storeWithClock()
    store.getState().updateMaster(rename('S'), 'profile.name')
    tick(300)
    store.getState().updateMaster(rename('Sa'), 'profile.name')
    tick(300)
    store.getState().updateMaster(rename('Sam'), 'profile.name')

    expect(store.getState().past).toHaveLength(1)
    store.getState().undo()
    expect(store.getState().workspace.master.profile.name).toBe('Alex Morgan')
  })

  it('starts a new step after a pause, a different key or an undo', async () => {
    const { store, tick } = await storeWithClock()
    store.getState().updateMaster(rename('A'), 'profile.name')
    tick(2000)
    store.getState().updateMaster(rename('B'), 'profile.name')
    store.getState().updateMaster(rename('C'), 'profile.headline')
    expect(store.getState().past).toHaveLength(3)

    store.getState().undo()
    store.getState().updateMaster(rename('D'), 'profile.headline')
    expect(store.getState().past).toHaveLength(3)
  })

  it('includes new master content in the active version only', async () => {
    const { store } = await storeWithClock()
    store.getState().updateMaster((m) => addSection(m, 'awards', 'sec-awards'))
    const state = store.getState()
    const included = (variantId: string) =>
      state.workspace.variants
        .find((v) => v.id === variantId)
        ?.sections.find((s) => s.sectionId === 'sec-awards')?.included

    expect(included('sample-balanced')).toBe(true)
    expect(included('sample-finance')).toBe(false)
  })

  it('ignores updates that return the same master', async () => {
    const { store } = await storeWithClock()
    store.getState().updateMaster((m) => m)
    expect(store.getState().past).toHaveLength(0)
  })
})
