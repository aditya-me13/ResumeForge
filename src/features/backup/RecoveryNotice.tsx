import type { WorkspaceError } from '../../domain'
import { downloadTextFile } from '../../shared/lib'

interface RecoveryNoticeProps {
  error: WorkspaceError | undefined
  rawData: unknown
  onStartFresh: () => void
}

/** Shown when saved data cannot be read. Nothing is overwritten until the user decides. */
export function RecoveryNotice({ error, rawData, onStartFresh }: RecoveryNoticeProps) {
  const downloadRaw = () =>
    downloadTextFile('resumeforge-unreadable-data.json', JSON.stringify(rawData, null, 2))

  return (
    <section className="recovery" role="alert" aria-labelledby="recovery-title">
      <h2 id="recovery-title">Your saved data could not be opened</h2>
      <p>{error?.message ?? 'The saved workspace is unreadable.'}</p>
      {error?.issues && error.issues.length > 0 && (
        <details>
          <summary>Technical details</summary>
          <ul>
            {error.issues.slice(0, 10).map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </details>
      )}
      <p>
        Nothing has been changed or deleted. Download a copy first, then start fresh or restore a
        backup.
      </p>
      <div className="recovery__actions">
        <button type="button" className="button button--primary" onClick={downloadRaw}>
          Download saved data
        </button>
        <button type="button" className="button" onClick={onStartFresh}>
          Start fresh
        </button>
      </div>
    </section>
  )
}
