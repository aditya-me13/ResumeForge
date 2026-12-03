import type { ShelfEntry } from '../../domain'

const KIND_LABEL: Record<ShelfEntry['kind'], string> = {
  section: 'Section',
  item: 'Entry',
  bullet: 'Bullet',
}

interface ShelfProps {
  entries: ShelfEntry[]
  onShow: (entry: ShelfEntry) => void
}

/** Content the master has but this version hides, ready to bring back. */
export function Shelf({ entries, onShow }: ShelfProps) {
  return (
    <section className="shelf" aria-labelledby="shelf-title">
      <h2 id="shelf-title" className="panel-title">
        Hidden in this version ({entries.length})
      </h2>
      {entries.length === 0 ? (
        <p className="shelf__empty">
          Nothing hidden. Use <strong>Hide</strong> on the page to keep content out of this version;
          it stays in your master.
        </p>
      ) : (
        <ul className="shelf__list">
          {entries.map((entry) => (
            <li key={`${entry.kind}:${entry.id}`} className="shelf__entry">
              <span className="shelf__text">
                <span className="shelf__kind">{KIND_LABEL[entry.kind]}</span>
                <span className="shelf__label">{entry.label}</span>
                {entry.context && <span className="shelf__context">in {entry.context}</span>}
              </span>
              <button
                type="button"
                className="button button--small"
                aria-label={`Show ${entry.label}`}
                onClick={() => onShow(entry)}
              >
                Show
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
