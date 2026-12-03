import { useMemo } from 'react'
import { moveSection, resolveVariant, setSectionIncluded } from '../domain'
import { SectionOutline } from '../features/outline'
import { ResumePreview } from '../features/preview'
import { selectActiveVariant, useWorkspace } from '../store'

export function EditorScreen() {
  const master = useWorkspace((s) => s.workspace.master)
  const variant = useWorkspace(selectActiveVariant)
  const updateVariant = useWorkspace((s) => s.updateVariant)

  const resolved = useMemo(
    () => (variant ? resolveVariant(master, variant).resume : undefined),
    [master, variant],
  )

  if (!variant || !resolved) {
    return <p className="empty-state">No resume version yet.</p>
  }

  return (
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
  )
}
