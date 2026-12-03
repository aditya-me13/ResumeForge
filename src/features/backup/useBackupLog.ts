import { useSyncExternalStore } from 'react'
import type { Workspace } from '../../domain'
import { downloadTextFile } from '../../shared/lib'
import { getBackupLog } from '../../shared/storage'
import { backupFileName, serializeBackup } from './backupFile'

/** When the last backup was exported (ISO string), kept in sync across components. */
export function useLastBackupAt(): string | undefined {
  const log = getBackupLog()
  return useSyncExternalStore(log.subscribe, log.get, log.get)
}

/** Downloads the workspace as a backup file and records the time. */
export function exportBackup(workspace: Workspace, now = new Date()) {
  downloadTextFile(backupFileName(now), serializeBackup(workspace, now))
  getBackupLog().record(now.toISOString())
}
