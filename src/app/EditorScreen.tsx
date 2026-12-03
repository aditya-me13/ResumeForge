import { useMemo, useState } from 'react'
import {
  DEFAULT_STYLE,
  addVariantToWorkspace,
  applyPreset,
  collectShelf,
  createVariantFromMaster,
  forkVariant,
  isSampleWorkspace,
  removeVariantFromWorkspace,
  resolveVariant,
  setBulletIncluded,
  setItemIncluded,
  setSectionIncluded,
  setVariantStyle,
  setVariantTone,
  syncVariant,
  type MasterResume,
  type ResumeVariant,
  type ShelfEntry,
  type Tone,
} from '../domain'
import { Shelf, VersionCanvas } from '../features/canvas'
import { DesignPanel, FitMeter, useFitToPage } from '../features/design'
import { MasterEditor } from '../features/master-editor'
import { DownloadPdfButton } from '../features/pdf'
import { ResumePreview } from '../features/preview'
import { VersionManager, type NewVersionSource } from '../features/versions'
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
  const shelf = useMemo(() => (variant ? collectShelf(master, variant) : []), [master, variant])
  const fit = useFitToPage(variant?.style ?? DEFAULT_STYLE, (style) => {
    // One undo step for the whole fitting run.
    if (variant) updateVariant(variant.id, (v) => ({ ...v, style }), `fit.${variant.id}`)
  })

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
      <div className="editor__bar">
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
        <DownloadPdfButton resume={resolved} />
      </div>

      <div className={`editor editor--${mode}`}>
        <aside className="editor__sidebar">
          {mode === 'arrange' ? (
            <>
              <VersionPanel master={master} variant={variant} />
              <hr className="editor__divider" />
              <DesignPanel
                key={variant.id}
                style={variant.style}
                tone={variant.tone}
                onChange={(patch, coalesceKey) =>
                  updateVariant(
                    variant.id,
                    (v) => setVariantStyle(v, patch),
                    coalesceKey && `${coalesceKey}.${variant.id}`,
                  )
                }
                onApplyPreset={(preset) =>
                  updateVariant(variant.id, (v) => applyPreset(master, v, preset))
                }
              />
              <hr className="editor__divider" />
              <Shelf
                entries={shelf}
                onShow={(entry) => updateVariant(variant.id, (v) => showEntry(v, entry))}
              />
            </>
          ) : (
            <MasterEditor master={master} onChange={updateMaster} />
          )}
        </aside>
        <div className="editor__canvas">
          <FitMeter
            report={fit.report}
            canTighten={fit.canTighten}
            fitting={fit.fitting}
            onFit={fit.start}
          />
          {mode === 'arrange' ? (
            <VersionCanvas
              master={master}
              resume={resolved}
              onChange={(update) => updateVariant(variant.id, update)}
              onFit={fit.onFit}
            />
          ) : (
            <ResumePreview resume={resolved} onFit={fit.onFit} />
          )}
        </div>
      </div>
    </>
  )
}

function showEntry(variant: ResumeVariant, entry: ShelfEntry): ResumeVariant {
  switch (entry.kind) {
    case 'section':
      return setSectionIncluded(variant, entry.id, true)
    case 'item':
      return setItemIncluded(variant, entry.id, true)
    case 'bullet':
      return setBulletIncluded(variant, entry.id, true)
  }
}

function VersionPanel({ master, variant }: { master: MasterResume; variant: ResumeVariant }) {
  const versionCount = useWorkspace((s) => s.workspace.variants.length)
  const updateVariant = useWorkspace((s) => s.updateVariant)
  const updateWorkspace = useWorkspace((s) => s.updateWorkspace)

  const withTone = (v: ResumeVariant, tone: Tone) =>
    syncVariant(master, setVariantTone(v, tone), { preferTone: true })

  const create = (name: string, tone: Tone, source: NewVersionSource) => {
    const next =
      source === 'master'
        ? applyPreset(master, createVariantFromMaster(master, { name, tone }), tone)
        : withTone(forkVariant(variant, { name }), tone)
    updateWorkspace((ws) => addVariantToWorkspace(ws, next))
  }

  return (
    <VersionManager
      variant={variant}
      canDelete={versionCount > 1}
      onRename={(name) =>
        updateVariant(variant.id, (v) => ({ ...v, name }), `variant.name.${variant.id}`)
      }
      onToneChange={(tone) => updateVariant(variant.id, (v) => withTone(v, tone))}
      onDuplicate={() =>
        updateWorkspace((ws) =>
          addVariantToWorkspace(ws, forkVariant(variant, { name: `${variant.name} (copy)` })),
        )
      }
      onDelete={() => updateWorkspace((ws) => removeVariantFromWorkspace(ws, variant.id))}
      onCreate={create}
    />
  )
}
