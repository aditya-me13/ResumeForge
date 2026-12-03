import {
  addItem,
  moveMasterSection,
  removeSection,
  SECTION_TYPES,
  updateSection,
  type Section,
  type SectionType,
} from '../../domain'
import { ENTRY_NOUN, SECTION_TYPE_LABELS } from './fields'
import { ItemEditor } from './ItemEditor'
import { MoveControls } from './MoveControls'
import type { MasterChange } from './types'

interface SectionEditorProps {
  section: Section
  index: number
  count: number
  onChange: MasterChange
}

export function SectionEditor({ section, index, count, onChange }: SectionEditorProps) {
  const label = section.title || `section ${index + 1}`

  return (
    <details className="me-card me-section" open>
      <summary className="me-section__summary">
        <span className="me-section__name">{label}</span>
        <span className="me-section__count">
          {section.items.length} {section.items.length === 1 ? 'entry' : 'entries'}
        </span>
      </summary>

      <div className="me-section__header">
        <label className="me-field me-field--grow">
          <span>Section title</span>
          <input
            value={section.title}
            onChange={(e) =>
              onChange(
                (m) => updateSection(m, section.id, { title: e.target.value }),
                `section.title.${section.id}`,
              )
            }
          />
        </label>
        <label className="me-field">
          <span>Type</span>
          <select
            value={section.type}
            onChange={(e) =>
              onChange((m) => updateSection(m, section.id, { type: e.target.value as SectionType }))
            }
          >
            {SECTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {SECTION_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
        <MoveControls
          label={`section ${label}`}
          index={index}
          count={count}
          onMove={(to) => onChange((m) => moveMasterSection(m, section.id, to))}
          onRemove={() => onChange((m) => removeSection(m, section.id))}
        />
      </div>

      <ol className="me-items">
        {section.items.map((item, i) => (
          <ItemEditor
            key={item.id}
            item={item}
            sectionType={section.type}
            index={i}
            count={section.items.length}
            onChange={onChange}
          />
        ))}
      </ol>
      <button
        type="button"
        className="button button--small"
        onClick={() => onChange((m) => addItem(m, section.id))}
      >
        Add {ENTRY_NOUN[section.type]}
      </button>
    </details>
  )
}
