/** Builds a minimal, valid text PDF (standard fonts) for tests. */

export interface PdfLineSpec {
  text: string
  x: number
  y: number
  size?: number
  bold?: boolean
}

const encode = (text: string) =>
  text
    .replace(/[\\()]/g, (c) => `\\${c}`)
    .replace(/\u2022/g, '\\225')
    .replace(/–/g, '\\226')

export function makePdf(pages: PdfLineSpec[][], width = 612, height = 792): Uint8Array {
  const objects: string[] = []
  const add = (body: string) => objects.push(body)

  add('<< /Type /Catalog /Pages 2 0 R >>')
  const pageIds = pages.map((_, i) => 5 + i * 2)
  add(
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`,
  )
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')

  for (const lines of pages) {
    const content = lines
      .map(
        (l) =>
          `BT /${l.bold ? 'F2' : 'F1'} ${l.size ?? 10} Tf ${l.x} ${l.y} Td (${encode(l.text)}) Tj ET`,
      )
      .join('\n')
    const contentId = objects.length + 2
    add(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] ` +
        `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`,
    )
    add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
  }

  let pdf = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((body, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`

  return Uint8Array.from(pdf, (c) => c.charCodeAt(0) & 0xff)
}
