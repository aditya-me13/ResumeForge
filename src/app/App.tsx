import { useMemo, useState } from 'react'
import { createSampleWorkspace, resolveVariant } from '../domain'
import { ResumePreview, VariantSwitcher } from '../features/preview'
import { APP_NAME, APP_VERSION, formatVersion } from '../shared/config'

export function App() {
  // Temporary in-memory sample until the persistent workspace store lands.
  const [workspace] = useState(() => createSampleWorkspace())
  const [activeId, setActiveId] = useState(workspace.activeVariantId)

  const activeVariant = workspace.variants.find((v) => v.id === activeId)
  const resolved = useMemo(
    () => (activeVariant ? resolveVariant(workspace.master, activeVariant).resume : undefined),
    [workspace.master, activeVariant],
  )

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1>{APP_NAME}</h1>
          <p className="app__tagline">
            One master resume. Many tailored versions. Drag, tweak, download.
          </p>
        </div>
        <VariantSwitcher variants={workspace.variants} activeId={activeId} onSelect={setActiveId} />
      </header>
      <main className="app__main">{resolved && <ResumePreview resume={resolved} />}</main>
      <footer className="app__footer">
        <span>{formatVersion(APP_VERSION)}</span>
        <span>Your data stays in this browser.</span>
      </footer>
    </div>
  )
}
