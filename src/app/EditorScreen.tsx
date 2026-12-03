import { useMemo } from 'react'
import { isSampleWorkspace, moveSection, resolveVariant, setSectionIncluded } from '../domain'
import { SectionOutline } from '../features/outline'
import { ResumePreview } from '../features/preview'
import { selectActiveVariant, useWorkspace } from '../store'

export function EditorScreen({ onImport }: { onImport: () => void }) {
  const master = useWorkspace((s) => s.workspace.master)
  const variant = useWorkspace(selectActiveVariant)
  const updateVariant = useWorkspace((s) => s.updateVariant)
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
      <div className="editor">
        <aside className="editor__sidebar">
          <SectionOutline
            master={master}
            variant={variant}
            onToggle={(id, included) =>
              updateVariant(variant.id, (v) => setSectionIncluded(v, id, included))
            }
            onMove={(id, to) => updateVariant(variant.id, (v) => moveSection(v, id, to))}
          />
        </aside>
        <div className="editor__canvas">
          <ResumePreview resume={resolved} />
        </div>
      </div>
    </>
  )
}
