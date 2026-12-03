import { exportBackup } from '../features/backup'
import { selectCanUndo, useWorkspace } from '../store'

interface CrashNoticeProps {
  error: Error
  onRetry: () => void
}

/** Shown when a view crashes: the data is safe, and the user can save it, undo or retry. */
export function CrashNotice({ error, onRetry }: CrashNoticeProps) {
  const workspace = useWorkspace((s) => s.workspace)
  const canUndo = useWorkspace(selectCanUndo)
  const undo = useWorkspace((s) => s.undo)

  return (
    <section className="recovery" role="alert" aria-labelledby="crash-title">
      <h2 id="crash-title">Something went wrong showing this screen</h2>
      <p>
        Your resume is still saved in this browser. Download a backup to be safe, then undo the last
        change or try again.
      </p>
      <p className="recovery__detail">{error.message}</p>
      <div className="recovery__actions">
        <button
          type="button"
          className="button button--primary"
          onClick={() => exportBackup(workspace)}
        >
          Download backup
        </button>
        <button
          type="button"
          className="button"
          disabled={!canUndo}
          onClick={() => {
            undo()
            onRetry()
          }}
        >
          Undo last change
        </button>
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    </section>
  )
}
