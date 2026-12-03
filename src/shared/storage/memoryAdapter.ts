import type { StorageAdapter } from './StorageAdapter'

/** In-memory adapter for tests and environments without IndexedDB. */
export function createMemoryAdapter(initial?: unknown): StorageAdapter & { saves: number } {
  let data: unknown = initial === undefined ? undefined : structuredClone(initial)
  const adapter = {
    saves: 0,
    load: () => Promise.resolve(data === undefined ? undefined : structuredClone(data)),
    save: (next: unknown) => {
      data = structuredClone(next)
      adapter.saves += 1
      return Promise.resolve()
    },
    clear: () => {
      data = undefined
      return Promise.resolve()
    },
  }
  return adapter
}
