export type ReminderLevel = 'none' | 'info' | 'warn'

export interface BackupReminder {
  level: ReminderLevel
  text: string
}

/** After this many days without a backup the reminder becomes a warning. */
export const BACKUP_WARN_DAYS = 14

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * What to tell the user about backups. Data lives only in this browser, so a copy elsewhere is
 * the only protection against clearing site data or losing the device.
 */
export function backupReminder(
  lastBackupAt: string | undefined,
  now: Date,
  hasOwnData: boolean,
): BackupReminder {
  if (!hasOwnData) return { level: 'none', text: '' }
  const last = lastBackupAt ? new Date(lastBackupAt) : undefined
  if (!last || Number.isNaN(last.getTime())) {
    return { level: 'warn', text: 'No backup yet. Your resume exists only in this browser.' }
  }
  const days = Math.max(0, Math.floor((now.getTime() - last.getTime()) / DAY_MS))
  const ago = days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`
  return days >= BACKUP_WARN_DAYS
    ? { level: 'warn', text: `Last backup ${ago}. Export a fresh copy.` }
    : { level: 'info', text: `Last backup ${ago}.` }
}
