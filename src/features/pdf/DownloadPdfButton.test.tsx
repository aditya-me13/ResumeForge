import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { resolveVariant, SAMPLE_MASTER, type ResolvedResume } from '../../domain'
import { makeVariant } from '../../domain/testing/fixtures'
import { DownloadPdfButton } from './DownloadPdfButton'

const { resume } = resolveVariant(SAMPLE_MASTER, makeVariant())

describe('DownloadPdfButton', () => {
  it('builds the PDF for the given version and shows progress', async () => {
    let finish: () => void = () => undefined
    const download = vi.fn<(r: ResolvedResume) => Promise<void>>(
      () => new Promise<void>((resolve) => (finish = resolve)),
    )
    render(<DownloadPdfButton resume={resume} download={download} />)

    fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }))
    expect(download).toHaveBeenCalledWith(resume)
    expect(screen.getByRole('button', { name: 'Preparing PDF…' })).toBeDisabled()

    await act(async () => finish())
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeEnabled()
  })

  it('reports a failure', async () => {
    const download = vi.fn<(r: ResolvedResume) => Promise<void>>(() =>
      Promise.reject(new Error('out of memory')),
    )
    render(<DownloadPdfButton resume={resume} download={download} />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Download PDF' }))
    })
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The PDF could not be created: out of memory',
    )
  })
})
