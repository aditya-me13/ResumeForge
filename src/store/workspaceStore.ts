import { createStore, type StoreApi } from 'zustand/vanilla'
import {
  createSampleWorkspace,
  parseWorkspace,
  type Id,
  type ResumeVariant,
  type Workspace,
  type WorkspaceError,
} from '../domain'
import type { StorageAdapter } from '../shared/storage'

/**
 * loading: reading saved data. ready: normal use, autosave on.
 * recovery: saved data could not be read. Autosave is off so nothing is overwritten until the
 * user downloads the raw data or explicitly starts fresh.
 */
export type WorkspaceStatus = 'loading' | 'ready' | 'recovery'

export interface WorkspaceState {
  status: WorkspaceStatus
  workspace: Workspace
  past: Workspace[]
  future: Workspace[]
  loadError?: WorkspaceError | undefined
  /** Unreadable data kept untouched for download while in recovery. */
  rawData?: unknown
  lastSavedAt?: string | undefined
  storageError?: string | undefined

  hydrate: () => Promise<void>
  setActiveVariant: (id: Id) => void
  updateVariant: (id: Id, update: (variant: ResumeVariant) => ResumeVariant) => void
  replaceWorkspace: (workspace: Workspace) => void
  startFresh: () => void
  undo: () => void
  redo: () => void
  markSaved: (at: string) => void
  markStorageError: (message: string) => void
}

export type WorkspaceStore = StoreApi<WorkspaceState>

export interface WorkspaceStoreOptions {
  adapter: StorageAdapter
  now?: () => Date
  historyLimit?: number
}

export function createWorkspaceStore({
  adapter,
  now = () => new Date(),
  historyLimit = 100,
}: WorkspaceStoreOptions): WorkspaceStore {
  return createStore<WorkspaceState>()((set, get) => {
    /** Applies an undoable change: current state goes onto the undo stack, redo is cleared. */
    const commit = (next: Workspace) => {
      const { workspace, past } = get()
      if (next === workspace) return
      set({ workspace: next, past: [...past, workspace].slice(-historyLimit), future: [] })
    }

    return {
      status: 'loading',
      workspace: createSampleWorkspace(now()),
      past: [],
      future: [],

      hydrate: async () => {
        let raw: unknown
        try {
          raw = await adapter.load()
        } catch {
          set({
            status: 'ready',
            storageError: 'Browser storage is unavailable. Changes will not be saved.',
          })
          return
        }

        if (raw === undefined) {
          set({ status: 'ready', workspace: createSampleWorkspace(now()) })
          return
        }

        const result = parseWorkspace(raw)
        if (result.ok) {
          set({ status: 'ready', workspace: result.value, past: [], future: [] })
        } else {
          set({ status: 'recovery', loadError: result.error, rawData: raw })
        }
      },

      setActiveVariant: (id) => {
        const { workspace } = get()
        if (workspace.activeVariantId === id || !workspace.variants.some((v) => v.id === id)) return
        // Navigation, not an edit: saved, but not part of undo history.
        set({ workspace: { ...workspace, activeVariantId: id } })
      },

      updateVariant: (id, update) => {
        const { workspace } = get()
        let changed = false
        const variants = workspace.variants.map((v) => {
          if (v.id !== id) return v
          const next = update(v)
          if (next === v) return v
          changed = true
          return { ...next, updatedAt: now().toISOString() }
        })
        if (changed) commit({ ...workspace, variants })
      },

      replaceWorkspace: (next) => commit(next),

      startFresh: () =>
        set({
          status: 'ready',
          workspace: createSampleWorkspace(now()),
          past: [],
          future: [],
          loadError: undefined,
          rawData: undefined,
        }),

      undo: () => {
        const { past, future, workspace } = get()
        const previous = past.at(-1)
        if (!previous) return
        set({ workspace: previous, past: past.slice(0, -1), future: [workspace, ...future] })
      },

      redo: () => {
        const { past, future, workspace } = get()
        const [next, ...rest] = future
        if (!next) return
        set({ workspace: next, past: [...past, workspace], future: rest })
      },

      markSaved: (at) => set({ lastSavedAt: at, storageError: undefined }),
      markStorageError: (message) => set({ storageError: message }),
    }
  })
}

export const selectActiveVariant = (state: WorkspaceState): ResumeVariant | undefined =>
  state.workspace.variants.find((v) => v.id === state.workspace.activeVariantId)

export const selectCanUndo = (state: WorkspaceState): boolean => state.past.length > 0

export const selectCanRedo = (state: WorkspaceState): boolean => state.future.length > 0
