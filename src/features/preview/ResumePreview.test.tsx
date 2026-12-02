import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { resolveVariant, SAMPLE_MASTER } from '../../domain'
import { makeVariant } from '../../domain/testing/fixtures'
import { ResumePreview } from './ResumePreview'

describe('ResumePreview', () => {
  const { resume } = resolveVariant(SAMPLE_MASTER, makeVariant('tech'))

  it('renders profile and every resolved section in order', () => {
    render(<ResumePreview resume={resume} />)
    expect(screen.getByRole('heading', { name: 'Alex Morgan' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Summary',
      'Experience',
      'Projects',
      'Education',
      'Skills',
    ])
  })

  it('renders experience bullets as a list', () => {
    render(<ResumePreview resume={resume} />)
    const experience = screen.getByRole('region', { name: 'Experience' })
    expect(within(experience).getAllByRole('listitem').length).toBeGreaterThan(0)
  })

  it('renders skills inline with their category', () => {
    render(<ResumePreview resume={resume} />)
    expect(screen.getByText('Python, SQL, dbt, Airflow, Tableau')).toBeInTheDocument()
  })
})
