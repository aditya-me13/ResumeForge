import {
  addBullet,
  moveItem,
  removeItem,
  updateItem,
  type Item,
  type SectionType,
} from '../../domain'
import { BulletEditor } from './BulletEditor'
import { BULLET_NOUN, ENTRY_NOUN, ITEM_FIELDS, optional } from './fields'
import { MoveControls } from './MoveControls'
import type { MasterChange } from './types'

interface ItemEditorProps {
  item: Item
  sectionType: SectionType
  index: number
  count: number
  onChange: MasterChange
}

export function ItemEditor({ item, sectionType, index, count, onChange }: ItemEditorProps) {
  const fields = ITEM_FIELDS[sectionType]
  const entryNoun = ENTRY_NOUN[sectionType]
  const bulletNoun = BULLET_NOUN[sectionType]
  const title = item.heading || `${entryNoun} ${index + 1}`

  return (
    <li className="me-item">
      <div className="me-item__header">
        <span className="me-item__title">{title}</span>
        <MoveControls
          label={title}
          index={index}
          count={count}
          onMove={(to) => onChange((m) => moveItem(m, item.id, to))}
          onRemove={() => onChange((m) => removeItem(m, item.id))}
        />
      </div>

      {Object.keys(fields).length > 0 && (
        <div className="me-grid">
          {(['heading', 'subheading', 'dates', 'location'] as const).map((key) => {
            const label = fields[key]
            if (!label) return null
            return (
              <label key={key} className="me-field">
                <span>{label}</span>
                <input
                  value={item[key] ?? ''}
                  onChange={(e) => {
                    const value = e.target.value
                    onChange(
                      (m) =>
                        updateItem(m, item.id, {
                          [key]: key === 'heading' ? value : optional(value),
                        }),
                      `item.${key}.${item.id}`,
                    )
                  }}
                />
              </label>
            )
          })}
        </div>
      )}

      <ul className="me-bullets">
        {item.bullets.map((bullet, i) => (
          <BulletEditor
            key={bullet.id}
            bullet={bullet}
            index={i}
            count={item.bullets.length}
            noun={bulletNoun}
            onChange={onChange}
          />
        ))}
      </ul>
      <button
        type="button"
        className="button button--small"
        onClick={() => onChange((m) => addBullet(m, item.id))}
      >
        Add {bulletNoun}
      </button>
    </li>
  )
}
