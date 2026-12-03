import type { StorageAdapter } from '../shared/storage'
import type { WorkspaceStore } from './workspaceStore'

export interface Autosave {
  /** Saves any pending change immediately. */
  flush: () => Promise<void>
  stop: () => void
}

/**
 * Saves the workspace shortly after each change while the store is ready.
 * Never saves during loading or recovery, so unreadable data is not overwritten.
 */
export function startAutosave(
  store: WorkspaceStore,
  adapter: StorageAdapter,
  { delayMs = 400, now = () => new Date() }: { delayMs?: number; now?: () => Date } = {},
): Autosave {
  let timer: ReturnType<typeof setTimeout> | undefined
  let pending = false

  const save = async () => {
    timer = undefined
    if (!pending) return
    pending = false
    const { workspace, markSaved, markStorageError } = store.getState()
    try {
      await adapter.save(workspace)
      markSaved(now().toISOString())
    } catch {
      markStorageError('Could not save to browser storage. Export a backup to keep your changes.')
    }
  }

  const unsubscribe = store.subscribe((state, prev) => {
    if (state.status !== 'ready' || state.workspace === prev.workspace) return
    pending = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => void save(), delayMs)
  })

  return {
    flush: () => {
      if (timer) clearTimeout(timer)
      return save()
    },
    stop: () => {
      if (timer) clearTimeout(timer)
      unsubscribe()
    },
  }
}
