import { useMemo, useState } from 'react'
import { isSampleWorkspace, moveSection, resolveVariant, setSectionIncluded } from '../domain'
import { MasterEditor } from '../features/master-editor'
import { SectionOutline } from '../features/outline'
import { ResumePreview } from '../features/preview'
import { selectActiveVariant, useWorkspace } from '../store'

type Mode = 'arrange' | 'content'

const MODES: { id: Mode; label: string }[] = [
  { id: 'arrange', label: 'Arrange version' },
  { id: 'content', label: 'Edit content' },
]

export function EditorScreen({ onImport }: { onImport: () => void }) {
  const [mode, setMode] = useState<Mode>('arrange')
  const master = useWorkspace((s) => s.workspace.master)
  const variant = useWorkspace(selectActiveVariant)
  const updateVariant = useWorkspace((s) => s.updateVariant)
  const updateMaster = useWorkspace((s) => s.updateMaster)
  const isSample = useWorkspace((s) => isSampleWorkspace(s.workspace))

  const resolved = useMemo(
    () => (variant ? resolveVariant(master, variant).resume : undefined),
    [master, variant],
  )

  if (!variant || !resolved) {
    return <p className="empty-state">No resume version yet.</p>
  }

  return (
    <>
      {isSample && (
        <div className="sample-banner">
          <span>You are looking at a sample resume. Import yours to start tailoring it.</span>
          <button type="button" className="button button--primary" onClick={onImport}>
            Import my resume
          </button>
        </div>
      )}
      <fieldset className="mode-switch">
        <legend className="visually-hidden">Editor mode</legend>
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="mode-switch__option"
            aria-pressed={mode === m.id}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </fieldset>

      <div className={`editor editor--${mode}`}>
        <aside className="editor__sidebar">
          {mode === 'arrange' ? (
            <SectionOutline
              master={master}
              variant={variant}
              onToggle={(id, included) =>
                updateVariant(variant.id, (v) => setSectionIncluded(v, id, included))
              }
              onMove={(id, to) => updateVariant(variant.id, (v) => moveSection(v, id, to))}
            />
          ) : (
            <MasterEditor master={master} onChange={updateMaster} />
          )}
        </aside>
        <div className="editor__canvas">
          <ResumePreview resume={resolved} />
        </div>
      </div>
    </>
  )
}
