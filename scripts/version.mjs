// Version helpers shared by the version-bump check and the release workflow.

/** Parses "A.B.C" (optionally prefixed with "v") into numbers, or returns undefined. */
export function parseVersion(text) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(text).trim())
  return match ? match.slice(1, 4).map(Number) : undefined
}

/** Classifies the change from `base` to `head`: major, minor, patch, none or invalid. */
export function classifyBump(base, head) {
  const a = parseVersion(base)
  const b = parseVersion(head)
  if (!a || !b) return 'invalid'
  const [aMajor, aMinor, aPatch] = a
  const [bMajor, bMinor, bPatch] = b
  if (bMajor === aMajor + 1 && bMinor === 0 && bPatch === 0) return 'major'
  if (bMajor === aMajor && bMinor === aMinor + 1 && bPatch === 0) return 'minor'
  if (bMajor === aMajor && bMinor === aMinor && bPatch === aPatch + 1) return 'patch'
  if (bMajor === aMajor && bMinor === aMinor && bPatch === aPatch) return 'none'
  return 'invalid'
}

/** Returns the body of the "## [vX.Y.Z]" section of a changelog, or undefined. */
export function changelogSection(changelog, version) {
  const lines = changelog.split(/\r?\n/)
  const start = lines.findIndex((l) => l.startsWith(`## [v${version}]`))
  if (start === -1) return undefined
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## ['))
  return lines
    .slice(start + 1, end === -1 ? undefined : end)
    .join('\n')
    .trim()
}
