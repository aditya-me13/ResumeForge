import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Bullet, Id, ResolvedBullet, Tone } from '../../domain'

const TONE_LABELS: Record<Tone, string> = {
  neutral: 'Neutral',
  finance: 'Finance',
  tech: 'Tech',
  consulting: 'Consulting',
  academic: 'Academic',
}

export interface BulletActions {
  onHide: (bulletId: Id) => void
  onPickWording: (bulletId: Id, phrasingId: Id) => void
  onOverride: (bulletId: Id, text: string | undefined) => void
}

interface CanvasBulletContentProps extends BulletActions {
  bullet: ResolvedBullet
  /** The master bullet, for its alternative wordings. */
  source: Bullet | undefined
}

const short = (text: string) => (text.length > 40 ? `${text.slice(0, 40)}…` : text)

/** Bullet text with version-only editing, wording choice and hide controls. */
export function CanvasBulletContent({
  bullet,
  source,
  onHide,
  onPickWording,
  onOverride,
}: CanvasBulletContentProps) {
  const [draft, setDraft] = useState<string>()
  const editing = draft !== undefined
  const editor = useRef<HTMLTextAreaElement>(null)

  // Move focus into the text box when the user starts editing.
  useEffect(() => {
    if (editing) editor.current?.focus()
  }, [editing])
  const name = short(bullet.text)

  const save = () => {
    if (draft !== undefined && draft.trim() !== bullet.text) onOverride(bullet.id, draft)
    setDraft(undefined)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      save()
    } else if (event.key === 'Escape') {
      setDraft(undefined)
    }
  }

  if (editing) {
    return (
      <span className="canvas-edit">
        <textarea
          aria-label={`Text of this bullet for this version: ${name}`}
          ref={editor}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <span className="canvas-edit__actions">
          <button type="button" className="button button--small button--primary" onClick={save}>
            Save for this version
          </button>
          <button
            type="button"
            className="button button--small"
            onClick={() => setDraft(undefined)}
          >
            Cancel
          </button>
        </span>
      </span>
    )
  }

  const wordings = source?.phrasings ?? []
  return (
    <>
      <span className="canvas-bullet__text">{bullet.text}</span>
      {bullet.isOverridden && <span className="canvas-badge">edited here</span>}
      <span className="canvas-bullet__tools">
        {wordings.length > 1 && (
          <select
            className="canvas-tool canvas-tool--select"
            aria-label={`Wording for: ${name}`}
            value={bullet.isOverridden ? '' : (bullet.phrasingId ?? '')}
            onChange={(e) => onPickWording(bullet.id, e.target.value)}
          >
            {bullet.isOverridden && <option value="">Custom text</option>}
            {wordings.map((p) => {
              const tone = p.tone ?? 'neutral'
              const sameTone = wordings.filter((w) => (w.tone ?? 'neutral') === tone)
              const n = sameTone.length > 1 ? ` ${sameTone.indexOf(p) + 1}` : ''
              return (
                <option key={p.id} value={p.id}>
                  {TONE_LABELS[tone]} wording{n}
                </option>
              )
            })}
          </select>
        )}
        <button
          type="button"
          className="canvas-tool"
          aria-label={`Edit for this version: ${name}`}
          onClick={() => setDraft(bullet.text)}
        >
          Edit
        </button>
        {bullet.isOverridden && (
          <button
            type="button"
            className="canvas-tool"
            aria-label={`Use the master text again: ${name}`}
            onClick={() => onOverride(bullet.id, undefined)}
          >
            Reset
          </button>
        )}
        <button
          type="button"
          className="canvas-tool"
          aria-label={`Hide from this version: ${name}`}
          onClick={() => onHide(bullet.id)}
        >
          Hide
        </button>
      </span>
    </>
  )
}
