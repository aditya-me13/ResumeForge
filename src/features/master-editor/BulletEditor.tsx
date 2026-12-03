import {
  addPhrasing,
  moveBullet,
  removeBullet,
  removePhrasing,
  TONES,
  updatePhrasing,
  type Bullet,
  type Tone,
} from '../../domain'
import { TONE_LABELS } from './fields'
import { MoveControls } from './MoveControls'
import type { MasterChange } from './types'

interface BulletEditorProps {
  bullet: Bullet
  index: number
  count: number
  noun: string
  onChange: MasterChange
}

export function BulletEditor({ bullet, index, count, noun, onChange }: BulletEditorProps) {
  const label = `${noun} ${index + 1}`
  const usedTones = new Set(bullet.phrasings.map((p) => p.tone ?? 'neutral'))
  const freeTones = TONES.filter((t) => !usedTones.has(t))

  return (
    <li className="me-bullet">
      <div className="me-bullet__phrasings">
        {bullet.phrasings.map((phrasing, i) => (
          <div key={phrasing.id} className="me-phrasing">
            <select
              aria-label={`Tone of ${label}, wording ${i + 1}`}
              value={phrasing.tone ?? 'neutral'}
              onChange={(e) =>
                onChange((m) =>
                  updatePhrasing(m, bullet.id, phrasing.id, { tone: e.target.value as Tone }),
                )
              }
            >
              {TONES.map((tone) => (
                <option key={tone} value={tone}>
                  {TONE_LABELS[tone]}
                </option>
              ))}
            </select>
            <textarea
              aria-label={`${label}, wording ${i + 1}`}
              rows={2}
              value={phrasing.text}
              onChange={(e) =>
                onChange(
                  (m) => updatePhrasing(m, bullet.id, phrasing.id, { text: e.target.value }),
                  `phrasing.${phrasing.id}`,
                )
              }
            />
            {bullet.phrasings.length > 1 && (
              <button
                type="button"
                className="icon-button icon-button--danger"
                aria-label={`Remove wording ${i + 1} of ${label}`}
                onClick={() => onChange((m) => removePhrasing(m, bullet.id, phrasing.id))}
              >
                ×
              </button>
            )}
          </div>
        ))}
        {freeTones.length > 0 && (
          <label className="me-add-wording">
            <span className="visually-hidden">Add a wording to {label}</span>
            <select
              value=""
              onChange={(e) => {
                const tone = e.target.value as Tone
                if (tone) onChange((m) => addPhrasing(m, bullet.id, tone))
              }}
            >
              <option value="">+ Add wording for a tone…</option>
              {freeTones.map((tone) => (
                <option key={tone} value={tone}>
                  {TONE_LABELS[tone]}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <MoveControls
        label={label}
        index={index}
        count={count}
        onMove={(to) => onChange((m) => moveBullet(m, bullet.id, to))}
        onRemove={() => onChange((m) => removeBullet(m, bullet.id))}
      />
    </li>
  )
}
