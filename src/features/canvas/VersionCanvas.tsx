import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useMemo } from 'react'
import {
  setBulletIncluded,
  setBulletOverride,
  setBulletPhrasing,
  setItemIncluded,
  setSectionIncluded,
  type Bullet,
  type Id,
  type MasterResume,
  type ResolvedItem,
  type ResolvedResume,
  type ResolvedSection,
  type ResumeVariant,
} from '../../domain'
import '../../styles/resume-page.css'
import { CanvasBulletContent, type BulletActions } from './CanvasBullet'
import { dragId, reorderFromDrop } from './dnd'
import { SortableBlock } from './SortableBlock'
import './canvas.css'

export type VariantChange = (update: (variant: ResumeVariant) => ResumeVariant) => void

interface VersionCanvasProps {
  master: MasterResume
  resume: ResolvedResume
  onChange: VariantChange
}

/** The page for one version: drag to reorder, hide, pick wordings, edit text for this version. */
export function VersionCanvas({ master, resume, onChange }: VersionCanvasProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const bullets = useMemo(
    () =>
      new Map(
        master.sections.flatMap((s) => s.items.flatMap((i) => i.bullets.map((b) => [b.id, b]))),
      ),
    [master],
  )

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) return
    onChange((v) => reorderFromDrop(v, active.data.current, over.data.current))
  }

  const actions: BulletActions = {
    onHide: (id) => onChange((v) => setBulletIncluded(v, id, false)),
    onPickWording: (id, phrasingId) =>
      onChange((v) => setBulletOverride(setBulletPhrasing(v, id, phrasingId), id, undefined)),
    onOverride: (id, text) => onChange((v) => setBulletOverride(v, id, text)),
  }
  const hideItem = (id: Id) => onChange((v) => setItemIncluded(v, id, false))
  const hideSection = (id: Id) => onChange((v) => setSectionIncluded(v, id, false))

  const { profile } = resume
  const contact = [profile.email, profile.phone, profile.location].filter(Boolean)

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <article
        className="resume-page resume-page--editable"
        aria-label={`${resume.variantName} resume, editable`}
      >
        <header className="resume-page__header">
          <h2 className="resume-page__name">{profile.name || 'Your name'}</h2>
          {profile.headline && <p className="resume-page__headline">{profile.headline}</p>}
          {(contact.length > 0 || profile.links.length > 0) && (
            <p className="resume-page__contact">
              {contact.map((c) => (
                <span key={c}>{c}</span>
              ))}
              {profile.links.map((link) => (
                <a key={link.id} href={link.url}>
                  {link.label}
                </a>
              ))}
            </p>
          )}
        </header>

        <SortableContext
          items={resume.sections.map((s) => dragId({ kind: 'section', id: s.id }))}
          strategy={verticalListSortingStrategy}
        >
          {resume.sections.map((section) => (
            <CanvasSection
              key={section.id}
              section={section}
              bullets={bullets}
              actions={actions}
              onHideSection={hideSection}
              onHideItem={hideItem}
            />
          ))}
        </SortableContext>
        {resume.sections.length === 0 && (
          <p className="canvas-empty">Everything is hidden. Bring content back from the shelf.</p>
        )}
      </article>
    </DndContext>
  )
}

interface SectionProps {
  section: ResolvedSection
  bullets: Map<Id, Bullet>
  actions: BulletActions
  onHideSection: (id: Id) => void
  onHideItem: (id: Id) => void
}

function CanvasSection({ section, bullets, actions, onHideSection, onHideItem }: SectionProps) {
  return (
    <SortableBlock
      as="section"
      className="resume-section"
      dragRef={{ kind: 'section', id: section.id, parentId: 'root' }}
      label={section.title}
      controls={
        <button
          type="button"
          className="canvas-tool"
          aria-label={`Hide section from this version: ${section.title}`}
          onClick={() => onHideSection(section.id)}
        >
          Hide
        </button>
      }
    >
      <h3 className="resume-section__title">{section.title}</h3>
      <SortableContext
        items={section.items.map((i) => dragId({ kind: 'item', id: i.id }))}
        strategy={verticalListSortingStrategy}
      >
        {section.items.map((item) => (
          <CanvasItem
            key={item.id}
            item={item}
            sectionId={section.id}
            sectionType={section.type}
            bullets={bullets}
            actions={actions}
            onHide={onHideItem}
          />
        ))}
      </SortableContext>
    </SortableBlock>
  )
}

interface ItemProps {
  item: ResolvedItem
  sectionId: Id
  sectionType: ResolvedSection['type']
  bullets: Map<Id, Bullet>
  actions: BulletActions
  onHide: (id: Id) => void
}

function CanvasItem({ item, sectionId, sectionType, bullets, actions, onHide }: ItemProps) {
  const label = item.heading || item.bullets[0]?.text.slice(0, 30) || 'entry'
  const hide = (
    <button
      type="button"
      className="canvas-tool"
      aria-label={`Hide entry from this version: ${label}`}
      onClick={() => onHide(item.id)}
    >
      Hide
    </button>
  )
  const dragRef = { kind: 'item' as const, id: item.id, parentId: sectionId }

  if (sectionType === 'summary' || sectionType === 'skills') {
    return (
      <SortableBlock dragRef={dragRef} label={label} controls={hide} className="canvas-inline">
        {item.bullets.map((b) => (
          <p key={b.id} className={`resume-item__${sectionType} canvas-bullet`}>
            {sectionType === 'skills' && item.heading && <strong>{item.heading}: </strong>}
            <CanvasBulletContent bullet={b} source={bullets.get(b.id)} {...actions} />
          </p>
        ))}
      </SortableBlock>
    )
  }

  return (
    <SortableBlock dragRef={dragRef} label={label} controls={hide} className="resume-item">
      <div className="resume-item__row">
        <span className="resume-item__heading">{item.heading}</span>
        {item.dates && <span className="resume-item__dates">{item.dates}</span>}
      </div>
      {(item.subheading || item.location) && (
        <div className="resume-item__row resume-item__row--sub">
          <span>{item.subheading}</span>
          {item.location && <span>{item.location}</span>}
        </div>
      )}
      {item.bullets.length > 0 && (
        <ul className="resume-item__bullets">
          <SortableContext
            items={item.bullets.map((b) => dragId({ kind: 'bullet', id: b.id }))}
            strategy={verticalListSortingStrategy}
          >
            {item.bullets.map((b) => (
              <SortableBlock
                key={b.id}
                as="li"
                className="canvas-bullet"
                dragRef={{ kind: 'bullet', id: b.id, parentId: item.id }}
                label={b.text.length > 40 ? `${b.text.slice(0, 40)}…` : b.text}
              >
                <CanvasBulletContent bullet={b} source={bullets.get(b.id)} {...actions} />
              </SortableBlock>
            ))}
          </SortableContext>
        </ul>
      )}
    </SortableBlock>
  )
}
