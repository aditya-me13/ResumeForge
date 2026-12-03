import { clear, createStore, get, set, type UseStore } from 'idb-keyval'
import type { StorageAdapter } from './StorageAdapter'

const DB_NAME = 'resumeforge'
const STORE_NAME = 'workspace'
const WORKSPACE_KEY = 'current'

/** Persists the workspace in the browser's IndexedDB. Data never leaves the device. */
export function createIndexedDbAdapter(
  store: UseStore = createStore(DB_NAME, STORE_NAME),
): StorageAdapter {
  return {
    load: () => get(WORKSPACE_KEY, store),
    save: (data) => set(WORKSPACE_KEY, data, store),
    clear: () => clear(store),
  }
}
