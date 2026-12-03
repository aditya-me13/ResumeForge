import type { FitReport, ResolvedItem, ResolvedResume, ResolvedSection } from '../../domain'
import { ResumePage } from '../page'

interface ResumePreviewProps {
  resume: ResolvedResume
  onFit?: (report: FitReport) => void
}

/** Read-only, print-like rendering of a resolved resume on a page. */
export function ResumePreview({ resume, onFit }: ResumePreviewProps) {
  return (
    <ResumePage
      resume={resume}
      label={`${resume.variantName} resume preview`}
      onFit={onFit}
      renderColumn={(sections) =>
        sections.map((section) => <PreviewSection key={section.id} section={section} />)
      }
    />
  )
}

function PreviewSection({ section }: { section: ResolvedSection }) {
  return (
    <section className="resume-section" aria-labelledby={`sec-${section.id}`}>
      <h3 id={`sec-${section.id}`} className="resume-section__title">
        {section.title}
      </h3>
      {section.items.map((item) => {
        switch (section.type) {
          case 'summary':
            return <SummaryItem key={item.id} item={item} />
          case 'skills':
            return <SkillItem key={item.id} item={item} />
          default:
            return <StandardItem key={item.id} item={item} />
        }
      })}
    </section>
  )
}

function SummaryItem({ item }: { item: ResolvedItem }) {
  return <p className="resume-item__summary">{item.bullets.map((b) => b.text).join(' ')}</p>
}

function SkillItem({ item }: { item: ResolvedItem }) {
  return (
    <p className="resume-item__skills">
      {item.heading && <strong>{item.heading}: </strong>}
      {item.bullets.map((b) => b.text).join(', ')}
    </p>
  )
}

function StandardItem({ item }: { item: ResolvedItem }) {
  return (
    <div className="resume-item">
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
          {item.bullets.map((b) => (
            <li key={b.id}>{b.text}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
