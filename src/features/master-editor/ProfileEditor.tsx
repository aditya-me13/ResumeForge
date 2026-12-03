import {
  addLink,
  removeLink,
  updateLink,
  updateProfile,
  type Profile,
  type ProfilePatch,
} from '../../domain'
import { optional } from './fields'
import type { MasterChange } from './types'

const FIELDS: { key: keyof ProfilePatch; label: string; type?: string; required?: boolean }[] = [
  { key: 'name', label: 'Full name', required: true },
  { key: 'headline', label: 'Headline' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'phone', label: 'Phone', type: 'tel' },
  { key: 'location', label: 'Location' },
]

export function ProfileEditor({ profile, onChange }: { profile: Profile; onChange: MasterChange }) {
  return (
    <fieldset className="me-card">
      <legend className="me-card__title">Profile</legend>
      <div className="me-grid">
        {FIELDS.map(({ key, label, type, required }) => (
          <label key={key} className="me-field">
            <span>{label}</span>
            <input
              type={type ?? 'text'}
              value={profile[key] ?? ''}
              onChange={(e) => {
                const value = e.target.value
                onChange(
                  (m) => updateProfile(m, { [key]: required ? value : optional(value) }),
                  `profile.${key}`,
                )
              }}
            />
          </label>
        ))}
      </div>

      <div className="me-links">
        <span className="me-subtitle">Links</span>
        {profile.links.map((link) => (
          <div key={link.id} className="me-link-row">
            <input
              aria-label="Link label"
              placeholder="Label (e.g. LinkedIn)"
              value={link.label}
              onChange={(e) =>
                onChange(
                  (m) => updateLink(m, link.id, { label: e.target.value }),
                  `link.label.${link.id}`,
                )
              }
            />
            <input
              aria-label="Link URL"
              placeholder="https://…"
              type="url"
              value={link.url}
              onChange={(e) =>
                onChange(
                  (m) => updateLink(m, link.id, { url: e.target.value }),
                  `link.url.${link.id}`,
                )
              }
            />
            <button
              type="button"
              className="icon-button icon-button--danger"
              aria-label={`Remove link ${link.label || link.url}`}
              onClick={() => onChange((m) => removeLink(m, link.id))}
            >
              ×
            </button>
          </div>
        ))}
        <button
          type="button"
          className="button button--small"
          onClick={() => onChange((m) => addLink(m))}
        >
          Add link
        </button>
      </div>
    </fieldset>
  )
}
