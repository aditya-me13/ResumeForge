import { useState } from 'react'
import type { ResolvedResume } from '../../domain'

type Status = { kind: 'idle' } | { kind: 'busy' } | { kind: 'error'; message: string }

interface DownloadPdfButtonProps {
  resume: ResolvedResume
  /** Injected in tests; defaults to building and downloading the PDF in the browser. */
  download?: (resume: ResolvedResume) => Promise<unknown>
}

const defaultDownload = async (resume: ResolvedResume) =>
  (await import('./downloadPdf')).downloadResumePdf(resume)

/** One click: the active version as a text-based PDF, named after the person and the version. */
export function DownloadPdfButton({ resume, download = defaultDownload }: DownloadPdfButtonProps) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const onClick = async () => {
    setStatus({ kind: 'busy' })
    try {
      await download(resume)
      setStatus({ kind: 'idle' })
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error)
      setStatus({ kind: 'error', message: `The PDF could not be created: ${detail}` })
    }
  }

  return (
    <span className="pdf-download">
      <button
        type="button"
        className="button button--primary"
        onClick={() => void onClick()}
        disabled={status.kind === 'busy'}
      >
        {status.kind === 'busy' ? 'Preparing PDF…' : 'Download PDF'}
      </button>
      {status.kind === 'error' && (
        <span className="pdf-download__error" role="alert">
          {status.message}
        </span>
      )}
    </span>
  )
}
