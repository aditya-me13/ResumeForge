import { act, fireEvent, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createMemoryAdapter } from '../shared/storage'
import { renderWithStore } from '../test/renderWithStore'
import { App } from './App'

const sectionTitles = () =>
  screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

describe('App', () => {
  it('renders the app name and version footer', async () => {
    await renderWithStore(<App />)
    expect(screen.getByRole('heading', { name: 'ResumeForge' })).toBeInTheDocument()
    expect(screen.getByText(/^v\d+\.\d+\.\d+$/)).toBeInTheDocument()
  })

  it('shows a loading state before the workspace is hydrated', async () => {
    await renderWithStore(<App />, { hydrate: false })
    expect(screen.getByText('Loading your workspace…')).toBeInTheDocument()
  })

  it('switches the preview between sample variants', async () => {
    await renderWithStore(<App />)
    expect(screen.getByRole('article', { name: 'Balanced resume, editable' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Finance' }))

    expect(screen.getByRole('button', { name: 'Finance' })).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByText(
        'Quantified pricing elasticity across 4,000 SKUs, adding $2.1M in annual gross profit.',
      ),
    ).toBeInTheDocument()
  })

  it('hides a section on the page, brings it back from the shelf and undoes', async () => {
    await renderWithStore(<App />)
    const undo = screen.getByRole('button', { name: 'Undo' })
    expect(undo).toBeDisabled()

    fireEvent.click(
      screen.getByRole('button', { name: 'Hide section from this version: Projects' }),
    )
    expect(sectionTitles()).not.toContain('Projects')
    expect(screen.getByRole('heading', { name: 'Hidden in this version (1)' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Show Projects' }))
    expect(sectionTitles()).toContain('Projects')

    fireEvent.click(undo)
    expect(sectionTitles()).not.toContain('Projects')
    expect(screen.getByRole('button', { name: 'Redo' })).toBeEnabled()
  })

  it('edits a bullet for one version only', async () => {
    await renderWithStore(<App />)
    fireEvent.click(
      screen.getByRole('button', { name: /^Edit for this version: Designed a portfolio KPI/ }),
    )
    const box = screen.getByRole('textbox', { name: /^Text of this bullet for this version/ })
    fireEvent.change(box, { target: { value: 'Built a KPI dashboard for 3 desks' } })
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(screen.getByText('Built a KPI dashboard for 3 desks')).toBeInTheDocument()
    expect(screen.getByText('edited here')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Finance' }))
    expect(screen.queryByText('Built a KPI dashboard for 3 desks')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Balanced' }))
    fireEvent.click(screen.getByRole('button', { name: /^Use the master text again/ }))
    expect(screen.queryByText('edited here')).not.toBeInTheDocument()
  })

  it('undoes with the keyboard shortcut', async () => {
    await renderWithStore(<App />)
    fireEvent.click(
      screen.getByRole('button', { name: 'Hide section from this version: Projects' }),
    )
    act(() => {
      fireEvent.keyDown(window, { key: 'z', metaKey: true })
    })
    expect(sectionTitles()).toContain('Projects')
  })

  it('switches a bullet to another wording on the page', async () => {
    await renderWithStore(<App />)
    const picker = screen.getByRole('combobox', { name: /^Wording for: Ran pricing experiments/ })
    fireEvent.change(picker, { target: { value: 'b-co-pricing-p2' } })
    expect(screen.getByText(/^Quantified pricing elasticity/)).toBeInTheDocument()
  })

  it('imports a pasted resume, replacing the sample, and can undo it', async () => {
    await renderWithStore(<App />)
    expect(screen.getByText(/looking at a sample resume/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Import my resume' }))
    fireEvent.change(screen.getByLabelText('Or paste the text of your resume'), {
      target: { value: 'Robin Ray\nrobin@ray.dev\nSKILLS\nTools: Figma, Notion' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Use pasted text' }))
    fireEvent.click(screen.getByRole('button', { name: 'Use this resume' }))

    expect(screen.getByRole('heading', { name: 'Robin Ray' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'General' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText(/looking at a sample resume/)).not.toBeInTheDocument()
    expect(screen.getByText(/No backup yet/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.getByRole('heading', { name: 'Alex Morgan' })).toBeInTheDocument()
  })

  it('edits content in the master and undoes typing in one step', async () => {
    await renderWithStore(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Edit content' }))

    const name = screen.getByLabelText('Full name')
    fireEvent.change(name, { target: { value: 'Alex' } })
    fireEvent.change(name, { target: { value: 'Alex Q' } })
    expect(screen.getByRole('heading', { name: 'Alex Q' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.getByRole('heading', { name: 'Alex Morgan' })).toBeInTheDocument()
  })

  it('creates, renames, retones, duplicates and deletes versions', async () => {
    await renderWithStore(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'New version' }))
    const form = screen.getByRole('form', { name: 'New version' })
    fireEvent.change(within(form).getByLabelText('Name'), { target: { value: 'Quant' } })
    fireEvent.change(within(form).getByLabelText('Tone'), { target: { value: 'tech' } })
    fireEvent.click(within(form).getByRole('button', { name: 'Create' }))
    expect(screen.getByRole('button', { name: 'Quant' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/^Analyst-engineer with 4 years/)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Quant Desk' } })
    expect(screen.getByRole('button', { name: 'Quant Desk' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Tone'), { target: { value: 'finance' } })
    expect(screen.getByText(/financial modelling, valuation/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Duplicate' }))
    expect(screen.getByRole('button', { name: 'Quant Desk (copy)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(screen.queryByRole('button', { name: 'Quant Desk (copy)' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Quant Desk' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('restyles a version and undoes it', async () => {
    await renderWithStore(<App />)
    const page = () => screen.getByRole('article', { name: 'Balanced resume, editable' })
    const theme = within(screen.getByRole('group', { name: 'Theme' }))
    expect(page()).toHaveClass('resume-page--title-rule')

    fireEvent.click(theme.getByRole('button', { name: 'Modern' }))
    expect(page()).toHaveClass('resume-page--title-bar')
    fireEvent.click(screen.getByRole('button', { name: 'Burgundy' }))
    expect(page().style.getPropertyValue('--page-accent')).toBe('#7a1f2b')

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(page()).toHaveClass('resume-page--title-rule')
  })

  it('applies a sector preset to the active version', async () => {
    await renderWithStore(<App />)
    fireEvent.change(screen.getByRole('combobox', { name: 'Sector preset' }), {
      target: { value: 'tech' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
    expect(sectionTitles()).toEqual(['Summary', 'Skills', 'Experience', 'Projects', 'Education'])
    expect(screen.getByLabelText('Tone')).toHaveValue('tech')
  })

  it('lays a version out in two columns and moves sections between them', async () => {
    await renderWithStore(<App />)
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Layout' })).getByRole('button', {
        name: 'Two columns',
      }),
    )
    expect(sectionTitles()).toEqual(['Education', 'Skills', 'Summary', 'Experience', 'Projects'])

    fireEvent.click(screen.getByRole('button', { name: 'Move Projects to the sidebar' }))
    expect(sectionTitles()).toEqual(['Projects', 'Education', 'Skills', 'Summary', 'Experience'])

    fireEvent.click(screen.getByRole('button', { name: 'Move Skills to the main column' }))
    expect(sectionTitles()).toContain('Skills')
    expect(screen.getByRole('group', { name: 'Sidebar width' })).toBeInTheDocument()
  })

  it('shows the page fit meter', async () => {
    await renderWithStore(<App />)
    expect(screen.getByText('Fits on one page')).toBeInTheDocument()
  })

  it('shows the recovery screen for unreadable saved data', async () => {
    await renderWithStore(<App />, { adapter: createMemoryAdapter({ schemaVersion: 1 }) })
    expect(
      screen.getByRole('heading', { name: 'Your saved data could not be opened' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Start fresh' }))
    expect(screen.getByRole('article', { name: 'Balanced resume, editable' })).toBeInTheDocument()
  })
})
