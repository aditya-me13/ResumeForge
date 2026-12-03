/**
 * Where the workspace is kept. The app depends on this interface only, so IndexedDB can later be
 * swapped for (or combined with) cloud sync without touching features.
 *
 * `load` returns raw, untrusted data: callers must validate it (see domain `parseWorkspace`).
 */
export interface StorageAdapter {
  load(): Promise<unknown>
  save(data: unknown): Promise<void>
  clear(): Promise<void>
}
