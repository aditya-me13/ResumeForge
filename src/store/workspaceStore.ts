import { createStore, type StoreApi } from 'zustand/vanilla'
import {
  createSampleWorkspace,
  parseWorkspace,
  syncVariant,
  type Id,
  type MasterResume,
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
  updateVariant: (
    id: Id,
    update: (variant: ResumeVariant) => ResumeVariant,
    coalesceKey?: string,
  ) => void
  /** Any undoable change to the whole workspace (e.g. adding or removing versions). */
  updateWorkspace: (update: (workspace: Workspace) => Workspace) => void
  /**
   * Edits the master and reconciles every version: new content is included in the active
   * version (shelved in the others), deleted content disappears, wordings follow each tone.
   * Edits with the same `coalesceKey` in quick succession form one undo step (e.g. typing).
   */
  updateMaster: (update: (master: MasterResume) => MasterResume, coalesceKey?: string) => void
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
  /** Edits with the same coalesce key within this window share one undo step. */
  coalesceMs?: number
}

export function createWorkspaceStore({
  adapter,
  now = () => new Date(),
  historyLimit = 100,
  coalesceMs = 1500,
}: WorkspaceStoreOptions): WorkspaceStore {
  return createStore<WorkspaceState>()((set, get) => {
    let lastKey: string | undefined
    let lastAt = 0

    /**
     * Applies an undoable change: current state goes onto the undo stack, redo is cleared.
     * A change with the same coalesce key as the previous one, soon after it, replaces it instead.
     */
    const commit = (next: Workspace, coalesceKey?: string) => {
      const { workspace, past } = get()
      if (next === workspace) return
      const at = now().getTime()
      const merge =
        coalesceKey !== undefined && coalesceKey === lastKey && at - lastAt <= coalesceMs
      lastKey = coalesceKey
      lastAt = at
      set({
        workspace: next,
        past: merge ? past : [...past, workspace].slice(-historyLimit),
        future: [],
      })
    }
    const breakCoalescing = () => {
      lastKey = undefined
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

      updateVariant: (id, update, coalesceKey) => {
        const { workspace } = get()
        let changed = false
        const variants = workspace.variants.map((v) => {
          if (v.id !== id) return v
          const next = update(v)
          if (next === v) return v
          changed = true
          return { ...next, updatedAt: now().toISOString() }
        })
        if (changed) commit({ ...workspace, variants }, coalesceKey)
      },

      updateWorkspace: (update) => commit(update(get().workspace)),

      updateMaster: (update, coalesceKey) => {
        const { workspace } = get()
        const master = update(workspace.master)
        if (master === workspace.master) return
        const variants = workspace.variants.map((v) =>
          syncVariant(master, v, {
            includeNew: v.id === workspace.activeVariantId,
            preferTone: true,
          }),
        )
        commit({ ...workspace, master, variants }, coalesceKey)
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
        breakCoalescing()
        const { past, future, workspace } = get()
        const previous = past.at(-1)
        if (!previous) return
        set({ workspace: previous, past: past.slice(0, -1), future: [workspace, ...future] })
      },

      redo: () => {
        breakCoalescing()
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
