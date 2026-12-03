import { parseWorkspace, type Workspace, type WorkspaceError } from '../../domain'
import { err, type Result } from '../../shared/lib'

const BACKUP_APP_ID = 'ResumeForge'

/** Serializes the workspace into a human-readable backup file. */
export function serializeBackup(workspace: Workspace, now = new Date()): string {
  return JSON.stringify(
    { app: BACKUP_APP_ID, exportedAt: now.toISOString(), ...workspace },
    null,
    2,
  )
}

export function backupFileName(now = new Date()): string {
  return `resumeforge-backup-${now.toISOString().slice(0, 10)}.json`
}

/** Parses and validates backup file text (also upgrades backups from older app versions). */
export function readBackup(text: string): Result<Workspace, WorkspaceError> {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return err({
      code: 'invalid',
      message: 'This file is not a valid ResumeForge backup (not JSON).',
    })
  }
  return parseWorkspace(data)
}
