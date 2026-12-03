import type { Id, MasterResume, ResumeVariant } from '../../domain'

interface SectionOutlineProps {
  master: MasterResume
  variant: ResumeVariant
  onToggle: (sectionId: Id, included: boolean) => void
  onMove: (sectionId: Id, toIndex: number) => void
}

/** Lists the variant's sections in order, to include/exclude and reorder them. */
export function SectionOutline({ master, variant, onToggle, onMove }: SectionOutlineProps) {
  const titles = new Map(master.sections.map((s) => [s.id, s.title]))
  const last = variant.sections.length - 1

  return (
    <nav className="outline" aria-label="Sections">
      <h2 className="outline__title">Sections</h2>
      <ol className="outline__list">
        {variant.sections.map((sel, index) => {
          const title = sel.titleOverride || titles.get(sel.sectionId) || 'Untitled section'
          return (
            <li key={sel.sectionId} className="outline__row">
              <label className="outline__label">
                <input
                  type="checkbox"
                  checked={sel.included}
                  onChange={(e) => onToggle(sel.sectionId, e.target.checked)}
                />
                <span>{title}</span>
              </label>
              <span className="outline__moves">
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Move ${title} up`}
                  disabled={index === 0}
                  onClick={() => onMove(sel.sectionId, index - 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`Move ${title} down`}
                  disabled={index === last}
                  onClick={() => onMove(sel.sectionId, index + 1)}
                >
                  ↓
                </button>
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
