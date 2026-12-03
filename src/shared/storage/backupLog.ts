/**
 * Remembers when the user last exported a backup. Kept apart from the workspace on purpose:
 * undo, restore and import must not change it. Storage failures (private mode, quota) are ignored;
 * the worst case is an extra reminder.
 */
export interface BackupLog {
  get(): string | undefined
  record(at: string): void
  subscribe(listener: () => void): () => void
}

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

export const BACKUP_LOG_KEY = 'resumeforge.lastBackupAt'

export function createBackupLog(storage: KeyValueStorage | undefined): BackupLog {
  const listeners = new Set<() => void>()
  let cached: string | undefined
  try {
    cached = storage?.getItem(BACKUP_LOG_KEY) ?? undefined
  } catch {
    cached = undefined
  }
  return {
    get: () => cached,
    record(at) {
      cached = at
      try {
        storage?.setItem(BACKUP_LOG_KEY, at)
      } catch {
        // Not persisted; the in-memory value still hides the reminder for this session.
      }
      for (const listener of listeners) listener()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

const browserStorage = (): KeyValueStorage | undefined => {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage
  } catch {
    return undefined
  }
}

let defaultLog: BackupLog | undefined

/** The app-wide log, backed by localStorage when available. */
export const getBackupLog = (): BackupLog => (defaultLog ??= createBackupLog(browserStorage()))

/** For tests: start each test from a clean log. */
export const resetBackupLog = () => {
  defaultLog = undefined
}
