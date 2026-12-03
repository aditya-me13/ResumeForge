export type { StorageAdapter } from './StorageAdapter'
export { createIndexedDbAdapter } from './indexedDbAdapter'
export { createMemoryAdapter } from './memoryAdapter'
export { requestPersistentStorage, type PersistenceStatus } from './persistentStorage'
export {
  BACKUP_LOG_KEY,
  createBackupLog,
  getBackupLog,
  resetBackupLog,
  type BackupLog,
} from './backupLog'
