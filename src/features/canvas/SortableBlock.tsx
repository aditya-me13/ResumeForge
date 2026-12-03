import { useDndContext } from '@dnd-kit/core'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { ReactNode } from 'react'
import { dragId, type DragRef } from './dnd'

interface SortableBlockProps {
  dragRef: DragRef
  /** Accessible name used for the drag handle, e.g. "Experience". */
  label: string
  as?: 'div' | 'li' | 'section'
  className?: string
  /** Extra controls shown next to the handle (hide, edit, wording…). */
  controls?: ReactNode
  children: ReactNode
}

const sameList = (a: DragRef, b: unknown): boolean =>
  typeof b === 'object' &&
  b !== null &&
  (b as DragRef).kind === a.kind &&
  (b as DragRef).parentId === a.parentId

/** A draggable block with a handle; only the handle starts a drag (mouse, touch or keyboard). */
export function SortableBlock({
  dragRef,
  label,
  as: Tag = 'div',
  className = '',
  controls,
  children,
}: SortableBlockProps) {
  const { active } = useDndContext()
  const dragged: unknown = active?.data.current
  const acceptsDrop = dragged === undefined || sameList(dragRef, dragged)
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: dragId(dragRef),
    data: dragRef,
    // While something is dragged, only blocks of the same kind in the same list accept the drop,
    // so arrow keys and pointer collisions stay within that list.
    disabled: { draggable: false, droppable: !acceptsDrop },
  })

  return (
    <Tag
      ref={setNodeRef}
      className={`canvas-block canvas-block--${dragRef.kind}${isDragging ? ' canvas-block--dragging' : ''} ${className}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <span className="canvas-block__tools">
        <button
          type="button"
          ref={setActivatorNodeRef}
          className="canvas-tool canvas-tool--handle"
          aria-label={`Drag ${label}`}
          {...attributes}
          {...listeners}
        >
          ⋮⋮
        </button>
        {controls}
      </span>
      {children}
    </Tag>
  )
}
