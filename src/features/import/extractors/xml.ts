/** Small helpers for walking Office Open XML with the DOM, matching on local names. */

export function parseXml(text: string): Document {
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new Error('Malformed XML in document')
  }
  return doc
}

export const childElements = (el: Element, localName?: string): Element[] =>
  Array.from(el.children).filter((c) => !localName || c.localName === localName)

export const firstChild = (el: Element, localName: string): Element | undefined =>
  childElements(el, localName)[0]

/** All descendants with a local name, in document order. */
export const descendants = (el: Element | Document, localName: string): Element[] =>
  Array.from(el.getElementsByTagNameNS('*', localName))

/** Reads an attribute by local name regardless of its namespace prefix. */
export function attr(el: Element | undefined, localName: string): string | undefined {
  if (!el) return undefined
  for (const a of Array.from(el.attributes)) {
    if (a.localName === localName) return a.value
  }
  return undefined
}

/** True if `el` sits inside an ancestor with the given local name (stopping at `root`). */
export function hasAncestor(el: Element, localName: string, root: Element): boolean {
  let node = el.parentElement
  while (node && node !== root) {
    if (node.localName === localName) return true
    node = node.parentElement
  }
  return false
}
