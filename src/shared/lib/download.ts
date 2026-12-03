/** Starts a browser download of a blob under the given file name. */
export function downloadBlob(fileName: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Revoke on the next tick so the browser has started the download.
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export function downloadTextFile(fileName: string, content: string, mimeType = 'application/json') {
  downloadBlob(fileName, new Blob([content], { type: mimeType }))
}
