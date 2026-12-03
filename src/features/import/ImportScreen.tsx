import { useMemo, useRef, useState, type DragEvent } from 'react'
import { createWorkspaceFromMaster, resolveVariant, type MasterResume } from '../../domain'
import { ResumePreview } from '../preview'
import { ACCEPTED_FILE_TYPES, extractFile } from './extractors'
import { textToDocument } from './extractors/text'
import type { RawDocument } from './model'
import {
  LINE_KINDS,
  LINE_KIND_LABELS,
  LOW_CONFIDENCE,
  structureResume,
  type LineKind,
  type LineOverrides,
} from './structurer'
import './import.css'

interface ImportScreenProps {
  /** Whether accepting will replace the user's own (non-sample) data. */
  replacesExistingData: boolean
  onAccept: (master: MasterResume) => void
  onCancel: () => void
}

export function ImportScreen({ replacesExistingData, onAccept, onCancel }: ImportScreenProps) {
  const [doc, setDoc] = useState<RawDocument>()
  const [fileName, setFileName] = useState<string>()

  if (!doc) {
    return (
      <ChooseSource
        onCancel={onCancel}
        onLoaded={(loaded, name) => {
          setDoc(loaded)
          setFileName(name)
        }}
      />
    )
  }
  return (
    <ReviewImport
      doc={doc}
      fileName={fileName}
      replacesExistingData={replacesExistingData}
      onBack={() => setDoc(undefined)}
      onAccept={onAccept}
    />
  )
}

function ChooseSource({
  onLoaded,
  onCancel,
}: {
  onLoaded: (doc: RawDocument, name: string) => void
  onCancel: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [pasted, setPasted] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)

  const readFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(undefined)
    const result = await extractFile(file)
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
    } else if (result.value.lines.length === 0) {
      setError(result.value.warnings[0] ?? 'No text was found in this file.')
    } else {
      onLoaded(result.value, file.name)
    }
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    void readFile(event.dataTransfer.files[0])
  }

  return (
    <section className="import" aria-labelledby="import-title">
      <div className="import__intro">
        <h2 id="import-title">Import your resume</h2>
        <p>
          Start from the resume you already have. Files are read in your browser and never uploaded.
        </p>
      </div>

      <div
        className={`import__drop${dragging ? ' import__drop--active' : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <p className="import__drop-title">Drop a PDF, DOCX or PPTX file here</p>
        <button
          type="button"
          className="button button--primary"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? 'Reading…' : 'Choose file'}
        </button>
        <input
          ref={input}
          type="file"
          accept={ACCEPTED_FILE_TYPES}
          className="visually-hidden"
          aria-label="Resume file"
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            void readFile(file)
          }}
        />
      </div>

      {error && (
        <p className="import__error" role="alert">
          {error}
        </p>
      )}

      <div className="import__paste">
        <label htmlFor="import-paste">Or paste the text of your resume</label>
        <textarea
          id="import-paste"
          rows={8}
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
          placeholder="Paste your resume here…"
        />
        <div className="import__actions">
          <button type="button" className="button" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className="button button--primary"
            disabled={!pasted.trim()}
            onClick={() => onLoaded(textToDocument(pasted), 'Pasted text')}
          >
            Use pasted text
          </button>
        </div>
      </div>
    </section>
  )
}

function ReviewImport({
  doc,
  fileName,
  replacesExistingData,
  onBack,
  onAccept,
}: {
  doc: RawDocument
  fileName: string | undefined
  replacesExistingData: boolean
  onBack: () => void
  onAccept: (master: MasterResume) => void
}) {
  const [overrides, setOverrides] = useState<LineOverrides>({})
  const [onlyUncertain, setOnlyUncertain] = useState(false)

  const result = useMemo(() => structureResume(doc.lines, overrides), [doc, overrides])
  const preview = useMemo(() => {
    const workspace = createWorkspaceFromMaster(result.master)
    const variant = workspace.variants[0]
    return variant ? resolveVariant(result.master, variant).resume : undefined
  }, [result.master])

  const counts = {
    sections: result.master.sections.length,
    entries: result.master.sections.reduce((n, s) => n + s.items.length, 0),
    bullets: result.master.sections.reduce(
      (n, s) => n + s.items.reduce((m, i) => m + i.bullets.length, 0),
      0,
    ),
  }
  const visible = onlyUncertain
    ? result.lines.filter((l) => l.confidence < LOW_CONFIDENCE)
    : result.lines

  const setKind = (index: number, kind: LineKind) =>
    setOverrides((current) => ({ ...current, [index]: kind }))

  return (
    <section className="import import--review" aria-labelledby="review-title">
      <div className="import__review-bar">
        <div>
          <h2 id="review-title">Check the import</h2>
          <p>
            {fileName ? `${fileName}: ` : ''}
            {counts.sections} sections, {counts.entries} entries, {counts.bullets} bullets.{' '}
            {result.lowConfidenceCount > 0
              ? `${result.lowConfidenceCount} line${result.lowConfidenceCount === 1 ? '' : 's'} may need a look.`
              : 'Everything was recognised confidently.'}
          </p>
          {doc.warnings.map((w) => (
            <p key={w} className="import__error">
              {w}
            </p>
          ))}
        </div>
        <div className="import__actions">
          <button type="button" className="button" onClick={onBack}>
            Back
          </button>
          <button
            type="button"
            className="button button--primary"
            onClick={() => onAccept(result.master)}
          >
            Use this resume
          </button>
        </div>
      </div>
      {replacesExistingData && (
        <p className="import__warning">
          This replaces your current master resume and versions. You can undo afterwards, and
          exporting a backup first is a good idea.
        </p>
      )}

      <div className="import__review">
        <div className="import__lines">
          <div className="import__lines-header">
            <h3>Recognised lines</h3>
            <label>
              <input
                type="checkbox"
                checked={onlyUncertain}
                onChange={(e) => setOnlyUncertain(e.target.checked)}
              />{' '}
              Only lines to check
            </label>
          </div>
          <ol className="import__line-list">
            {visible.map((line) => {
              const uncertain = line.confidence < LOW_CONFIDENCE
              return (
                <li
                  key={line.index}
                  className={`import__line import__line--${line.kind}${uncertain ? ' import__line--uncertain' : ''}`}
                >
                  <select
                    aria-label={`Type of line: ${line.text}`}
                    value={line.kind}
                    onChange={(e) => setKind(line.index, e.target.value as LineKind)}
                  >
                    {LINE_KINDS.map((kind) => (
                      <option key={kind} value={kind}>
                        {LINE_KIND_LABELS[kind]}
                      </option>
                    ))}
                  </select>
                  <span className="import__line-text">{line.text}</span>
                  {uncertain && <span className="import__badge">check</span>}
                </li>
              )
            })}
          </ol>
        </div>
        <div className="import__preview">{preview && <ResumePreview resume={preview} />}</div>
      </div>
    </section>
  )
}
