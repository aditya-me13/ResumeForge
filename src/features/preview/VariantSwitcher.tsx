import type { Id, ResumeVariant } from '../../domain'

interface VariantSwitcherProps {
  variants: ResumeVariant[]
  activeId: Id | undefined
  onSelect: (id: Id) => void
}

export function VariantSwitcher({ variants, activeId, onSelect }: VariantSwitcherProps) {
  return (
    <fieldset className="variant-switcher">
      <legend className="visually-hidden">Resume versions</legend>
      {variants.map((v) => (
        <button
          key={v.id}
          type="button"
          className="variant-switcher__option"
          aria-pressed={v.id === activeId}
          onClick={() => onSelect(v.id)}
        >
          {v.name}
        </button>
      ))}
    </fieldset>
  )
}
