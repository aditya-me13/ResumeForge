export type PersistenceStatus = 'persisted' | 'best-effort' | 'unsupported'

/**
 * Asks the browser not to evict this site's storage under pressure.
 * Browsers may grant it silently (e.g. installed or frequently used sites) or decline.
 */
export async function requestPersistentStorage(
  storage: Pick<StorageManager, 'persist' | 'persisted'> | undefined = globalThis.navigator
    ?.storage,
): Promise<PersistenceStatus> {
  if (!storage?.persist || !storage.persisted) return 'unsupported'
  try {
    if (await storage.persisted()) return 'persisted'
    return (await storage.persist()) ? 'persisted' : 'best-effort'
  } catch {
    return 'best-effort'
  }
}
