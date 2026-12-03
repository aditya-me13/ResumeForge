import { useState } from 'react'
import { addSection, SECTION_TYPES, type MasterResume, type SectionType } from '../../domain'
import { SECTION_TYPE_LABELS } from './fields'
import { ProfileEditor } from './ProfileEditor'
import { SectionEditor } from './SectionEditor'
import type { MasterChange } from './types'
import './master-editor.css'

interface MasterEditorProps {
  master: MasterResume
  onChange: MasterChange
}

/** Form editor for the master resume: everything every version draws from. */
export function MasterEditor({ master, onChange }: MasterEditorProps) {
  const [newType, setNewType] = useState<SectionType>('experience')

  return (
    <div className="master-editor">
      <p className="master-editor__hint">
        Changes here update every version. New content is added to the current version; other
        versions keep it aside until you include it.
      </p>
      <ProfileEditor profile={master.profile} onChange={onChange} />
      {master.sections.map((section, index) => (
        <SectionEditor
          key={section.id}
          section={section}
          index={index}
          count={master.sections.length}
          onChange={onChange}
        />
      ))}
      <div className="me-card me-add-section">
        <label className="me-field">
          <span>New section type</span>
          <select value={newType} onChange={(e) => setNewType(e.target.value as SectionType)}>
            {SECTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {SECTION_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="button button--primary"
          onClick={() => onChange((m) => addSection(m, newType))}
        >
          Add section
        </button>
      </div>
    </div>
  )
}
