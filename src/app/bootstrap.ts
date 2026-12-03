import { createIndexedDbAdapter, requestPersistentStorage } from '../shared/storage'
import { createWorkspaceStore, startAutosave, type WorkspaceStore } from '../store'

/** Creates the app's store backed by IndexedDB, with autosave and a persistence request. */
export function createAppStore(): WorkspaceStore {
  const adapter = createIndexedDbAdapter()
  const store = createWorkspaceStore({ adapter })
  const autosave = startAutosave(store, adapter)

  // Save pending edits when the tab is hidden or closed.
  window.addEventListener('pagehide', () => void autosave.flush())
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') void autosave.flush()
  })

  void requestPersistentStorage()
  void store.getState().hydrate()
  return store
}
