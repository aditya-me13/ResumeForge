import { useRef, useState, type ChangeEvent } from 'react'
import type { Workspace } from '../../domain'
import { downloadTextFile } from '../../shared/lib'
import { backupFileName, readBackup, serializeBackup } from './backupFile'

interface BackupControlsProps {
  workspace: Workspace
  onRestore: (workspace: Workspace) => void
}

type Message = { kind: 'success' | 'error'; text: string }

export function BackupControls({ workspace, onRestore }: BackupControlsProps) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<Message>()

  const exportBackup = () => {
    downloadTextFile(backupFileName(), serializeBackup(workspace))
    setMessage({ kind: 'success', text: 'Backup downloaded.' })
  }

  const importBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = '' // allow choosing the same file again
    if (!file) return

    const result = readBackup(await file.text())
    if (result.ok) {
      onRestore(result.value)
      setMessage({ kind: 'success', text: `Restored “${file.name}”. Undo is available.` })
    } else {
      setMessage({ kind: 'error', text: result.error.message })
    }
  }

  return (
    <div className="backup-controls">
      <button type="button" className="button" onClick={exportBackup}>
        Export backup
      </button>
      <button type="button" className="button" onClick={() => fileInput.current?.click()}>
        Restore backup
      </button>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="visually-hidden"
        aria-label="Backup file"
        tabIndex={-1}
        onChange={(e) => void importBackup(e)}
      />
      {message && (
        <p
          className={`backup-controls__message backup-controls__message--${message.kind}`}
          role={message.kind === 'error' ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}
    </div>
  )
}
