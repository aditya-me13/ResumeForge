import { useState } from 'react'
import type { Workspace } from '../../domain'
import { backupReminder } from './reminder'
import { exportBackup, useLastBackupAt } from './useBackupLog'

interface BackupReminderNoticeProps {
  workspace: Workspace
  /** False while the built-in sample is shown: nothing of the user's to lose yet. */
  hasOwnData: boolean
  /** Fixed in tests; otherwise the time the notice first appeared. */
  now?: Date
}

/** A quiet line about the last backup that turns into a nudge when one is overdue. */
export function BackupReminderNotice({ workspace, hasOwnData, now }: BackupReminderNoticeProps) {
  const [mountedAt] = useState(() => new Date())
  const reminder = backupReminder(useLastBackupAt(), now ?? mountedAt, hasOwnData)
  if (reminder.level === 'none') return null
  return (
    <span className={`backup-reminder backup-reminder--${reminder.level}`}>
      <output>{reminder.text}</output>
      {reminder.level === 'warn' && (
        <button
          type="button"
          className="button button--small"
          onClick={() => exportBackup(workspace)}
        >
          Export backup now
        </button>
      )}
    </span>
  )
}
