import { render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  resolveVariant,
  SAMPLE_MASTER,
  setVariantStyle,
  type FitReport,
  type VariantStyle,
} from '../../domain'
import { makeVariant } from '../../domain/testing/fixtures'
import { ResumePage } from './ResumePage'

const resumeWith = (style: Partial<VariantStyle>) =>
  resolveVariant(SAMPLE_MASTER, setVariantStyle(makeVariant(), style)).resume

const renderPage = (style: Partial<VariantStyle>, onFit?: (report: FitReport) => void) =>
  render(
    <ResumePage
      resume={resumeWith(style)}
      label="Test page"
      onFit={onFit}
      renderColumn={(sections, column) => (
        <div data-testid={`column-${column}`}>
          {sections.map((s) => (
            <h3 key={s.id}>{s.title}</h3>
          ))}
        </div>
      )}
    />,
  )

const titles = (column: string) =>
  within(screen.getByTestId(`column-${column}`))
    .queryAllByRole('heading')
    .map((h) => h.textContent)

describe('ResumePage', () => {
  afterEach(() => vi.restoreAllMocks())

  it('renders every section in one column by default', () => {
    renderPage({})
    expect(titles('main')).toEqual(['Summary', 'Experience', 'Projects', 'Education', 'Skills'])
    expect(screen.queryByTestId('column-side')).not.toBeInTheDocument()
  })

  it('splits sections into a sidebar and a main column', () => {
    renderPage({ layout: 'sidebar' })
    expect(titles('side')).toEqual(['Education', 'Skills'])
    expect(titles('main')).toEqual(['Summary', 'Experience', 'Projects'])
  })

  it('applies theme tokens to the page', () => {
    renderPage({ theme: 'modern', paper: 'letter', accent: '#7a1f2b' })
    const page = screen.getByRole('article', { name: 'Test page' })
    expect(page).toHaveClass('resume-page--title-bar', 'resume-page--header-left')
    expect(page.style.getPropertyValue('--page-width')).toBe('215.9mm')
    expect(page.style.getPropertyValue('--page-accent')).toBe('#7a1f2b')
  })

  it('reports the fit and marks page breaks when content runs over', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(1500)
    const onFit = vi.fn<(report: FitReport) => void>()
    const { container } = renderPage({}, onFit)
    expect(onFit).toHaveBeenLastCalledWith(expect.objectContaining({ state: 'over', pages: 2 }))
    expect(container.querySelectorAll('.resume-page__break')).toHaveLength(1)
  })
})
