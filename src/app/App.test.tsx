import { act, fireEvent, screen } from '@testing-library/react'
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
    expect(screen.getByRole('article', { name: 'Balanced resume preview' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Finance' }))

    expect(screen.getByRole('button', { name: 'Finance' })).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByText(
        'Quantified pricing elasticity across 4,000 SKUs, adding $2.1M in annual gross profit.',
      ),
    ).toBeInTheDocument()
  })

  it('hides a section from the outline and undoes it', async () => {
    await renderWithStore(<App />)
    const undo = screen.getByRole('button', { name: 'Undo' })
    expect(undo).toBeDisabled()

    fireEvent.click(screen.getByRole('checkbox', { name: 'Projects' }))
    expect(sectionTitles()).not.toContain('Projects')

    fireEvent.click(undo)
    expect(sectionTitles()).toContain('Projects')
    expect(screen.getByRole('button', { name: 'Redo' })).toBeEnabled()
  })

  it('reorders sections from the outline', async () => {
    await renderWithStore(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Move Skills up' }))
    expect(sectionTitles().slice(-2)).toEqual(['Skills', 'Education'])
  })

  it('undoes with the keyboard shortcut', async () => {
    await renderWithStore(<App />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Projects' }))
    act(() => {
      fireEvent.keyDown(window, { key: 'z', metaKey: true })
    })
    expect(sectionTitles()).toContain('Projects')
  })

  it('shows the recovery screen for unreadable saved data', async () => {
    await renderWithStore(<App />, { adapter: createMemoryAdapter({ schemaVersion: 1 }) })
    expect(
      screen.getByRole('heading', { name: 'Your saved data could not be opened' }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Start fresh' }))
    expect(screen.getByRole('article', { name: 'Balanced resume preview' })).toBeInTheDocument()
  })
})
