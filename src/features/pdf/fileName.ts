const MAX_LENGTH = 80

/** Letters and digits from any script are kept; everything else becomes one underscore. */
const toPart = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '')

/** A safe file name such as "Alex_Morgan_Finance.pdf". */
export function pdfFileName(name: string, versionName: string): string {
  const parts = [toPart(name), toPart(versionName)].filter(Boolean)
  const base = (parts.join('_') || 'Resume').slice(0, MAX_LENGTH).replace(/_+$/, '')
  return `${base}.pdf`
}
