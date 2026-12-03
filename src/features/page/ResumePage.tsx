import { useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  assessFit,
  pageTokens,
  type Column,
  type FitReport,
  type ResolvedResume,
  type ResolvedSection,
} from '../../domain'
import { pageCssVariables, usablePageHeightPx } from './pageStyle'
import './page.css'

interface ResumePageProps {
  resume: ResolvedResume
  label: string
  className?: string
  /**
   * Renders the sections of one column. In the single-column layout it is called once with every
   * section and column "main".
   */
  renderColumn: (sections: ResolvedSection[], column: Column) => ReactNode
  /** Called after each layout with how the content fits the page. */
  onFit?: (report: FitReport) => void
}

/**
 * The themed page shared by the editable canvas and the read-only preview: paper size, margins,
 * fonts, header and the one- or two-column layout. Page breaks are marked where content spills.
 */
export function ResumePage({
  resume,
  label,
  className = '',
  renderColumn,
  onFit,
}: ResumePageProps) {
  const tokens = useMemo(() => pageTokens(resume.style), [resume.style])
  const bodyRef = useRef<HTMLDivElement>(null)
  const [pages, setPages] = useState(1)
  const usable = usablePageHeightPx(tokens)

  // Measure after every render, but only report when the page or the measurement changed: a new
  // resume (content or style edit) always reports, so "fit to page" sees each step, while
  // re-renders caused by the report itself do not loop. The observer catches late font loading
  // and window resizes.
  const latest = useRef({ resume, usable, onFit })
  const lastReported = useRef<{ resume: ResolvedResume; key: string } | undefined>(undefined)

  const measure = useCallback(() => {
    const body = bodyRef.current
    if (!body) return
    const { resume: current, usable: height, onFit: report } = latest.current
    const fit = assessFit(body.offsetHeight, height)
    const key = `${fit.pages}|${fit.fill}|${fit.state}`
    const last = lastReported.current
    if (last && last.resume === current && last.key === key) return
    lastReported.current = { resume: current, key }
    setPages(fit.pages)
    report?.(fit)
  }, [])

  useLayoutEffect(() => {
    latest.current = { resume, usable, onFit }
    measure()
  })
  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(body)
    return () => observer.disconnect()
  }, [measure])

  const sidebar = resume.style.layout === 'sidebar'
  const classes = [
    'resume-page',
    `resume-page--title-${tokens.sectionTitle}`,
    `resume-page--header-${tokens.headerAlign}`,
    sidebar ? 'resume-page--sidebar' : '',
    className,
  ]

  return (
    <article
      className={classes.filter(Boolean).join(' ')}
      style={pageCssVariables(tokens)}
      aria-label={label}
    >
      <div ref={bodyRef} className="resume-page__body">
        <PageHeader resume={resume} />
        {sidebar ? (
          <div className="resume-page__columns">
            <div className="resume-page__column resume-page__column--side">
              {renderColumn(
                resume.sections.filter((s) => s.column === 'side'),
                'side',
              )}
            </div>
            <div className="resume-page__column resume-page__column--main">
              {renderColumn(
                resume.sections.filter((s) => s.column === 'main'),
                'main',
              )}
            </div>
          </div>
        ) : (
          renderColumn(resume.sections, 'main')
        )}
        {Array.from({ length: pages - 1 }, (_, i) => (
          <div
            key={i}
            className="resume-page__break"
            style={{ top: `${(i + 1) * usable}px` }}
            aria-hidden="true"
          >
            <span>Page {i + 2}</span>
          </div>
        ))}
      </div>
    </article>
  )
}

function PageHeader({ resume }: { resume: ResolvedResume }) {
  const { profile } = resume
  const contact = [profile.email, profile.phone, profile.location].filter(Boolean)
  return (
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
  )
}
