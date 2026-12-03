import JSZip from 'jszip'

/** Builds minimal DOCX/PPTX packages for tests. Only the parts the extractors read are included. */

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'

export interface DocxParagraph {
  text: string
  bold?: boolean
  size?: number
  style?: string
  list?: number
}

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function docxParagraph(p: DocxParagraph): string {
  const pPr = [
    p.style ? `<w:pStyle w:val="${p.style}"/>` : '',
    p.list !== undefined
      ? `<w:numPr><w:ilvl w:val="${p.list}"/><w:numId w:val="1"/></w:numPr>`
      : '',
  ].join('')
  const rPr = [p.bold ? '<w:b/>' : '', p.size ? `<w:sz w:val="${p.size * 2}"/>` : ''].join('')
  const runs = p.text
    .split('\n')
    .map(
      (part, i) =>
        `${i > 0 ? '<w:r><w:br/></w:r>' : ''}<w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${escapeXml(part)}</w:t></w:r>`,
    )
    .join('')
  return `<w:p>${pPr ? `<w:pPr>${pPr}</w:pPr>` : ''}${runs}</w:p>`
}

export function docxTable(rows: string[][]): string {
  const tr = rows
    .map(
      (cells) =>
        `<w:tr>${cells.map((c) => `<w:tc>${docxParagraph({ text: c })}</w:tc>`).join('')}</w:tr>`,
    )
    .join('')
  return `<w:tbl>${tr}</w:tbl>`
}

export async function makeDocx(bodyXml: string): Promise<ArrayBuffer> {
  const zip = new JSZip()
  zip.file(
    '[Content_Types].xml',
    '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
  )
  zip.file(
    'word/document.xml',
    `<?xml version="1.0"?><w:document ${W}><w:body>${bodyXml}</w:body></w:document>`,
  )
  return zip.generateAsync({ type: 'arraybuffer' })
}

export interface PptxShape {
  x: number
  y: number
  paragraphs: { text: string; bold?: boolean; size?: number; level?: number; bullet?: boolean }[]
}

export async function makePptx(slides: PptxShape[][]): Promise<ArrayBuffer> {
  const zip = new JSZip()
  slides.forEach((shapes, index) => {
    const sp = shapes
      .map((shape) => {
        const ps = shape.paragraphs
          .map((p) => {
            const pPr = `<a:pPr${p.level ? ` lvl="${p.level}"` : ''}>${p.bullet ? '<a:buChar char="•"/>' : ''}</a:pPr>`
            const rPr = `<a:rPr${p.bold ? ' b="1"' : ''}${p.size ? ` sz="${p.size * 100}"` : ''}/>`
            return `<a:p>${pPr}<a:r>${rPr}<a:t>${escapeXml(p.text)}</a:t></a:r></a:p>`
          })
          .join('')
        return `<p:sp><p:spPr><a:xfrm><a:off x="${shape.x}" y="${shape.y}"/></a:xfrm></p:spPr><p:txBody>${ps}</p:txBody></p:sp>`
      })
      .join('')
    zip.file(
      `ppt/slides/slide${index + 1}.xml`,
      `<?xml version="1.0"?><p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><p:cSld><p:spTree>${sp}</p:spTree></p:cSld></p:sld>`,
    )
  })
  return zip.generateAsync({ type: 'arraybuffer' })
}
