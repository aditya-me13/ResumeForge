import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { MasterResume } from '../../domain'
import { ImportScreen } from './ImportScreen'

const RESUME = `Alex Kim
alex@kim.io | Denver, CO
EXPERIENCE
Data Analyst | Acme | 2020 – 2023
• Built dashboards for 5 teams
Did a thing that matters a lot to everyone involved`

const setup = (replacesExistingData = false) => {
  const onAccept = vi.fn<(master: MasterResume) => void>()
  const onCancel = vi.fn<() => void>()
  render(
    <ImportScreen
      replacesExistingData={replacesExistingData}
      onAccept={onAccept}
      onCancel={onCancel}
    />,
  )
  return { onAccept, onCancel }
}

const pasteAndReview = (text = RESUME) => {
  fireEvent.change(screen.getByLabelText('Or paste the text of your resume'), {
    target: { value: text },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Use pasted text' }))
}

describe('ImportScreen', () => {
  it('disables pasting until there is text and supports cancel', () => {
    const { onCancel } = setup()
    expect(screen.getByRole('button', { name: 'Use pasted text' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalled()
  })

  it('reviews pasted text with a live preview and accepts it', () => {
    const { onAccept } = setup()
    pasteAndReview()

    expect(screen.getByRole('heading', { name: 'Check the import' })).toBeInTheDocument()
    const preview = screen.getByRole('article')
    expect(within(preview).getByRole('heading', { name: 'Alex Kim' })).toBeInTheDocument()
    expect(within(preview).getByText(/^Built dashboards for 5 teams/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Use this resume' }))
    const master = onAccept.mock.calls[0]?.[0]
    expect(master?.profile).toMatchObject({ name: 'Alex Kim', email: 'alex@kim.io' })
    expect(master?.sections[0]?.items[0]).toMatchObject({
      heading: 'Data Analyst',
      subheading: 'Acme',
      dates: '2020 – 2023',
    })
  })

  it('re-structures when the user corrects a line', () => {
    const { onAccept } = setup()
    pasteAndReview()

    const select = screen.getByRole('combobox', {
      name: 'Type of line: Did a thing that matters a lot to everyone involved',
    })
    fireEvent.change(select, { target: { value: 'ignore' } })
    expect(
      within(screen.getByRole('article')).queryByText(/Did a thing that matters/),
    ).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Use this resume' }))
    expect(JSON.stringify(onAccept.mock.calls[0]?.[0])).not.toContain('Did a thing')
  })

  it('can filter to uncertain lines', () => {
    setup()
    pasteAndReview('Pat Q\nI build things.\nSome more context about me here.')
    const all = screen.getAllByRole('combobox').length
    fireEvent.click(screen.getByRole('checkbox', { name: 'Only lines to check' }))
    expect(screen.getAllByRole('combobox').length).toBeLessThan(all)
  })

  it('warns when accepting would replace existing data', () => {
    setup(true)
    pasteAndReview()
    expect(screen.getByText(/replaces your current master resume/)).toBeInTheDocument()
  })

  it('reads an uploaded text file', async () => {
    setup()
    fireEvent.change(screen.getByLabelText('Resume file'), {
      target: { files: [new File([RESUME], 'resume.txt', { type: 'text/plain' })] },
    })
    expect(await screen.findByRole('heading', { name: 'Check the import' })).toBeInTheDocument()
    expect(screen.getByText(/resume\.txt:/)).toBeInTheDocument()
  })

  it('explains unsupported files', async () => {
    setup()
    fireEvent.change(screen.getByLabelText('Resume file'), {
      target: { files: [new File(['x'], 'resume.doc')] },
    })
    expect(await screen.findByRole('alert')).toHaveTextContent(/Old \.doc/)
  })
})
