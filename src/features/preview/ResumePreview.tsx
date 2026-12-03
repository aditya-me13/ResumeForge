import type { ResolvedItem, ResolvedResume, ResolvedSection } from '../../domain'
import '../../styles/resume-page.css'

interface ResumePreviewProps {
  resume: ResolvedResume
}

/** Read-only, print-like rendering of a resolved resume on a page. */
export function ResumePreview({ resume }: ResumePreviewProps) {
  const { profile } = resume
  const contact = [profile.email, profile.phone, profile.location].filter(Boolean)

  return (
    <article className="resume-page" aria-label={`${resume.variantName} resume preview`}>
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
      {resume.sections.map((section) => (
        <PreviewSection key={section.id} section={section} />
      ))}
    </article>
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
