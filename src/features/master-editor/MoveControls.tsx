interface MoveControlsProps {
  label: string
  index: number
  count: number
  onMove: (toIndex: number) => void
  onRemove: () => void
}

/** Up / down / remove buttons shared by sections, entries and bullets. */
export function MoveControls({ label, index, count, onMove, onRemove }: MoveControlsProps) {
  return (
    <span className="move-controls">
      <button
        type="button"
        className="icon-button"
        aria-label={`Move ${label} up`}
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
      >
        ↑
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label={`Move ${label} down`}
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
      >
        ↓
      </button>
      <button
        type="button"
        className="icon-button icon-button--danger"
        aria-label={`Remove ${label}`}
        onClick={onRemove}
      >
        ×
      </button>
    </span>
  )
}
