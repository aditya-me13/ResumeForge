import { BackupControls } from '../features/backup'
import { selectCanRedo, selectCanUndo, useUndoRedoShortcuts, useWorkspace } from '../store'

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })

export function Toolbar({ onImport }: { onImport: () => void }) {
  useUndoRedoShortcuts()
  const workspace = useWorkspace((s) => s.workspace)
  const canUndo = useWorkspace(selectCanUndo)
  const canRedo = useWorkspace(selectCanRedo)
  const undo = useWorkspace((s) => s.undo)
  const redo = useWorkspace((s) => s.redo)
  const replaceWorkspace = useWorkspace((s) => s.replaceWorkspace)

  return (
    <div className="toolbar" role="toolbar" aria-label="Workspace">
      <button type="button" className="button button--primary" onClick={onImport}>
        Import resume
      </button>
      <span className="toolbar__divider" aria-hidden="true" />
      <button type="button" className="button" onClick={undo} disabled={!canUndo}>
        Undo
      </button>
      <button type="button" className="button" onClick={redo} disabled={!canRedo}>
        Redo
      </button>
      <span className="toolbar__divider" aria-hidden="true" />
      <BackupControls workspace={workspace} onRestore={replaceWorkspace} />
    </div>
  )
}

export function SaveStatus() {
  const lastSavedAt = useWorkspace((s) => s.lastSavedAt)
  const storageError = useWorkspace((s) => s.storageError)

  if (storageError) {
    return (
      <span className="save-status save-status--error" role="alert">
        {storageError}
      </span>
    )
  }
  return (
    <output className="save-status">
      {lastSavedAt
        ? `Saved in this browser at ${timeFormat.format(new Date(lastSavedAt))}`
        : 'Your data stays in this browser.'}
    </output>
  )
}
