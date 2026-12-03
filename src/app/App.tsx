import { RecoveryNotice } from '../features/backup'
import { VariantSwitcher } from '../features/preview'
import { APP_NAME, APP_VERSION, formatVersion } from '../shared/config'
import { useWorkspace } from '../store'
import { EditorScreen } from './EditorScreen'
import { SaveStatus, Toolbar } from './Toolbar'

export function App() {
  const status = useWorkspace((s) => s.status)

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1>{APP_NAME}</h1>
          <p className="app__tagline">
            One master resume. Many tailored versions. Drag, tweak, download.
          </p>
        </div>
        {status === 'ready' && <HeaderControls />}
      </header>
      <main className="app__main">
        <MainContent />
      </main>
      <footer className="app__footer">
        <span>{formatVersion(APP_VERSION)}</span>
        <SaveStatus />
      </footer>
    </div>
  )
}

function HeaderControls() {
  const variants = useWorkspace((s) => s.workspace.variants)
  const activeId = useWorkspace((s) => s.workspace.activeVariantId)
  const setActiveVariant = useWorkspace((s) => s.setActiveVariant)

  return (
    <div className="app__controls">
      <VariantSwitcher variants={variants} activeId={activeId} onSelect={setActiveVariant} />
      <Toolbar />
    </div>
  )
}

function MainContent() {
  const status = useWorkspace((s) => s.status)
  const loadError = useWorkspace((s) => s.loadError)
  const rawData = useWorkspace((s) => s.rawData)
  const startFresh = useWorkspace((s) => s.startFresh)

  switch (status) {
    case 'loading':
      return <p className="empty-state">Loading your workspace…</p>
    case 'recovery':
      return <RecoveryNotice error={loadError} rawData={rawData} onStartFresh={startFresh} />
    case 'ready':
      return <EditorScreen />
  }
}
