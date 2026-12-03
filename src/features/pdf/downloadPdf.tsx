import type { ResolvedResume } from '../../domain'
import { downloadBlob } from '../../shared/lib'
import { pdfFileName } from './fileName'

/** Builds the PDF in the browser. The PDF library is loaded only when first needed. */
export async function renderResumePdf(resume: ResolvedResume): Promise<Blob> {
  const [{ pdf }, { ResumeDocument }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('./ResumeDocument'),
  ])
  return pdf(<ResumeDocument resume={resume} />).toBlob()
}

export async function downloadResumePdf(resume: ResolvedResume): Promise<string> {
  const fileName = pdfFileName(resume.profile.name, resume.variantName)
  downloadBlob(fileName, await renderResumePdf(resume))
  return fileName
}
