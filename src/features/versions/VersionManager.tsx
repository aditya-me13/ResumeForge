import { useState, type FormEvent } from 'react'
import { TONES, type ResumeVariant, type Tone } from '../../domain'
import './versions.css'

const TONE_LABELS: Record<Tone, string> = {
  neutral: 'Balanced',
  finance: 'Finance',
  tech: 'Tech',
  consulting: 'Consulting',
  academic: 'Academic',
}

export type NewVersionSource = 'master' | 'current'

interface VersionManagerProps {
  variant: ResumeVariant
  canDelete: boolean
  onRename: (name: string) => void
  onToneChange: (tone: Tone) => void
  onDuplicate: () => void
  onDelete: () => void
  onCreate: (name: string, tone: Tone, source: NewVersionSource) => void
}

/** Settings for the active version, plus creating new ones. */
export function VersionManager({
  variant,
  canDelete,
  onRename,
  onToneChange,
  onDuplicate,
  onDelete,
  onCreate,
}: VersionManagerProps) {
  const [creating, setCreating] = useState(false)

  return (
    <section className="versions" aria-labelledby="versions-title">
      <h2 id="versions-title" className="panel-title">
        This version
      </h2>
      <div className="versions__fields">
        <label className="versions__field">
          <span>Name</span>
          <input
            value={variant.name}
            onChange={(e) => onRename(e.target.value)}
            onBlur={(e) => {
              if (!e.target.value.trim()) onRename('Untitled version')
            }}
          />
        </label>
        <label className="versions__field">
          <span>Tone</span>
          <select value={variant.tone} onChange={(e) => onToneChange(e.target.value as Tone)}>
            {TONES.map((tone) => (
              <option key={tone} value={tone}>
                {TONE_LABELS[tone]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="versions__actions">
        <button type="button" className="button button--small" onClick={onDuplicate}>
          Duplicate
        </button>
        <button
          type="button"
          className="button button--small button--danger"
          onClick={onDelete}
          disabled={!canDelete}
          title={canDelete ? undefined : 'At least one version is needed'}
        >
          Delete
        </button>
        <button
          type="button"
          className="button button--small button--primary"
          onClick={() => setCreating((c) => !c)}
          aria-expanded={creating}
        >
          New version
        </button>
      </div>
      {creating && (
        <NewVersionForm
          onCancel={() => setCreating(false)}
          onCreate={(name, tone, source) => {
            onCreate(name, tone, source)
            setCreating(false)
          }}
        />
      )}
    </section>
  )
}

function NewVersionForm({
  onCreate,
  onCancel,
}: {
  onCreate: (name: string, tone: Tone, source: NewVersionSource) => void
  onCancel: () => void
}) {
  const [tone, setTone] = useState<Tone>('finance')
  const [name, setName] = useState('')
  const [source, setSource] = useState<NewVersionSource>('master')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onCreate(name.trim() || TONE_LABELS[tone], tone, source)
  }

  return (
    <form className="versions__new" onSubmit={submit} aria-label="New version">
      <label className="versions__field">
        <span>Name</span>
        <input
          value={name}
          placeholder={`e.g. ${TONE_LABELS[tone]} – Company`}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label className="versions__field">
        <span>Tone</span>
        <select value={tone} onChange={(e) => setTone(e.target.value as Tone)}>
          {TONES.map((t) => (
            <option key={t} value={t}>
              {TONE_LABELS[t]}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="versions__source">
        <legend>Start from</legend>
        <label>
          <input
            type="radio"
            name="source"
            checked={source === 'master'}
            onChange={() => setSource('master')}
          />{' '}
          Everything in the master
        </label>
        <label>
          <input
            type="radio"
            name="source"
            checked={source === 'current'}
            onChange={() => setSource('current')}
          />{' '}
          A copy of this version
        </label>
      </fieldset>
      <div className="versions__actions">
        <button type="button" className="button button--small" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button--small button--primary">
          Create
        </button>
      </div>
    </form>
  )
}
