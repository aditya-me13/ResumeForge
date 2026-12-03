import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setSectionIncluded } from '../domain'
import { FIXED_NOW } from '../domain/testing/fixtures'
import { createMemoryAdapter, type StorageAdapter } from '../shared/storage'
import { startAutosave } from './autosave'
import { createWorkspaceStore } from './workspaceStore'

const now = () => FIXED_NOW
const edit = (store: ReturnType<typeof createWorkspaceStore>) =>
  store
    .getState()
    .updateVariant('sample-balanced', (v) =>
      setSectionIncluded(v, 'sec-projects', !v.sections[2]?.included),
    )

describe('startAutosave', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('debounces bursts of changes into one save', async () => {
    const adapter = createMemoryAdapter()
    const store = createWorkspaceStore({ adapter, now })
    await store.getState().hydrate()
    const autosave = startAutosave(store, adapter, { delayMs: 300, now })
    const savesAfterHydrate = adapter.saves

    edit(store)
    edit(store)
    edit(store)
    await vi.advanceTimersByTimeAsync(300)

    expect(adapter.saves - savesAfterHydrate).toBe(1)
    expect(await adapter.load()).toEqual(store.getState().workspace)
    expect(store.getState().lastSavedAt).toBe(FIXED_NOW.toISOString())
    autosave.stop()
  })

  it('saves the sample workspace created on first launch', async () => {
    const adapter = createMemoryAdapter()
    const store = createWorkspaceStore({ adapter, now })
    const autosave = startAutosave(store, adapter, { delayMs: 300, now })
    await store.getState().hydrate()
    await vi.advanceTimersByTimeAsync(300)
    expect(await adapter.load()).toEqual(store.getState().workspace)
    autosave.stop()
  })

  it('never overwrites unreadable data while in recovery', async () => {
    const corrupt = { schemaVersion: 1, master: 'oops' }
    const adapter = createMemoryAdapter(corrupt)
    const store = createWorkspaceStore({ adapter, now })
    const autosave = startAutosave(store, adapter, { delayMs: 300, now })
    await store.getState().hydrate()
    store.getState().setActiveVariant('sample-tech')
    await autosave.flush()

    expect(await adapter.load()).toEqual(corrupt)
    autosave.stop()
  })

  it('flush saves immediately', async () => {
    const adapter = createMemoryAdapter()
    const store = createWorkspaceStore({ adapter, now })
    await store.getState().hydrate()
    const autosave = startAutosave(store, adapter, { delayMs: 10_000, now })
    edit(store)
    await autosave.flush()
    expect(await adapter.load()).toEqual(store.getState().workspace)
    autosave.stop()
  })

  it('reports save failures without throwing', async () => {
    const adapter: StorageAdapter = {
      load: () => Promise.resolve(undefined),
      save: () => Promise.reject(new Error('quota')),
      clear: () => Promise.resolve(),
    }
    const store = createWorkspaceStore({ adapter, now })
    await store.getState().hydrate()
    const autosave = startAutosave(store, adapter, { delayMs: 10, now })
    edit(store)
    await autosave.flush()
    expect(store.getState().storageError).toMatch(/Could not save/)
    autosave.stop()
  })
})
