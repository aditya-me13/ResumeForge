import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithStore } from '../test/renderWithStore'
import { useWorkspace } from '../store'
import { CrashNotice } from './CrashNotice'
import { ErrorBoundary } from './ErrorBoundary'

/** Crashes while the master has a section titled "Boom". */
function Fragile() {
  const crash = useWorkspace((s) => s.workspace.master.sections.some((x) => x.title === 'Boom'))
  if (crash) throw new Error('Cannot draw this section')
  return <p>All good</p>
}

describe('ErrorBoundary with CrashNotice', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockReturnValue(undefined)
  })
  afterEach(() => vi.restoreAllMocks())

  it('replaces a crashed view with a recovery notice, and undo brings it back', async () => {
    const { store } = await renderWithStore(
      <ErrorBoundary fallback={CrashNotice}>
        <Fragile />
      </ErrorBoundary>,
    )
    expect(screen.getByText('All good')).toBeInTheDocument()

    act(() =>
      store.getState().updateMaster((m) => ({
        ...m,
        sections: m.sections.map((s, i) => (i === 0 ? { ...s, title: 'Boom' } : s)),
      })),
    )
    expect(
      screen.getByRole('heading', { name: 'Something went wrong showing this screen' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Cannot draw this section')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Undo last change' }))
    expect(screen.getByText('All good')).toBeInTheDocument()
  })

  it('keeps the notice when retrying does not help', async () => {
    const { store } = await renderWithStore(
      <ErrorBoundary fallback={CrashNotice}>
        <Fragile />
      </ErrorBoundary>,
    )
    act(() =>
      store.getState().updateMaster((m) => ({
        ...m,
        sections: m.sections.map((s, i) => (i === 0 ? { ...s, title: 'Boom' } : s)),
      })),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
