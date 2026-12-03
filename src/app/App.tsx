import { useState } from 'react'
import { createWorkspaceFromMaster, isSampleWorkspace } from '../domain'
import { BackupReminderNotice, RecoveryNotice } from '../features/backup'
import { ImportScreen } from '../features/import'
import { VariantSwitcher } from '../features/preview'
import { APP_NAME, APP_VERSION, formatVersion } from '../shared/config'
import { useWorkspace } from '../store'
import { CrashNotice } from './CrashNotice'
import { EditorScreen } from './EditorScreen'
import { ErrorBoundary } from './ErrorBoundary'
import { SaveStatus, Toolbar } from './Toolbar'

type View = 'editor' | 'import'

export function App() {
  const status = useWorkspace((s) => s.status)
  const [view, setView] = useState<View>('editor')

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1>{APP_NAME}</h1>
          <p className="app__tagline">
            One master resume. Many tailored versions. Drag, tweak, download.
          </p>
        </div>
        {status === 'ready' && view === 'editor' && (
          <HeaderControls onImport={() => setView('import')} />
        )}
      </header>
      <main className="app__main">
        <ErrorBoundary key={view} fallback={CrashNotice}>
          <MainContent view={view} onViewChange={setView} />
        </ErrorBoundary>
      </main>
      <footer className="app__footer">
        <span>{formatVersion(APP_VERSION)}</span>
        <span className="app__footer-status">
          {status === 'ready' && <FooterBackupReminder />}
          <SaveStatus />
        </span>
      </footer>
    </div>
  )
}

function FooterBackupReminder() {
  const workspace = useWorkspace((s) => s.workspace)
  const hasOwnData = useWorkspace((s) => !isSampleWorkspace(s.workspace))
  return <BackupReminderNotice workspace={workspace} hasOwnData={hasOwnData} />
}

function HeaderControls({ onImport }: { onImport: () => void }) {
  const variants = useWorkspace((s) => s.workspace.variants)
  const activeId = useWorkspace((s) => s.workspace.activeVariantId)
  const setActiveVariant = useWorkspace((s) => s.setActiveVariant)

  return (
    <div className="app__controls">
      <VariantSwitcher variants={variants} activeId={activeId} onSelect={setActiveVariant} />
      <Toolbar onImport={onImport} />
    </div>
  )
}

function MainContent({ view, onViewChange }: { view: View; onViewChange: (view: View) => void }) {
  const status = useWorkspace((s) => s.status)
  const loadError = useWorkspace((s) => s.loadError)
  const rawData = useWorkspace((s) => s.rawData)
  const startFresh = useWorkspace((s) => s.startFresh)
  const isSample = useWorkspace((s) => isSampleWorkspace(s.workspace))
  const replaceWorkspace = useWorkspace((s) => s.replaceWorkspace)

  switch (status) {
    case 'loading':
      return <p className="empty-state">Loading your workspace…</p>
    case 'recovery':
      return <RecoveryNotice error={loadError} rawData={rawData} onStartFresh={startFresh} />
    case 'ready':
      return view === 'import' ? (
        <ImportScreen
          replacesExistingData={!isSample}
          onCancel={() => onViewChange('editor')}
          onAccept={(master) => {
            replaceWorkspace(createWorkspaceFromMaster(master))
            onViewChange('editor')
          }}
        />
      ) : (
        <EditorScreen onImport={() => onViewChange('import')} />
      )
  }
}
