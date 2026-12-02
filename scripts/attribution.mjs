// Detects AI-attribution text (co-author trailers, "generated with" footers) in commits and files.
// Shared by the commitlint plugin, the `check:attribution` script and CI.

const AI_NAMES = [
  'claude',
  'anthropic',
  'openai',
  'chatgpt',
  'gpt-?\\d',
  'copilot',
  'gemini',
  'cursor',
  'codeium',
  'tabnine',
  'devin',
  'aider',
]
const NAMES = AI_NAMES.join('|')

/** @type {{ id: string, pattern: RegExp }[]} */
export const ATTRIBUTION_PATTERNS = [
  { id: 'co-author-trailer', pattern: new RegExp(`co-?authored-?by\\s*:.*(${NAMES})`, 'i') },
  {
    id: 'generated-with-footer',
    pattern: new RegExp(
      `(generated|written|created|authored)\\s+(with|by|using)\\s+\\[?(${NAMES})`,
      'i',
    ),
  },
  { id: 'robot-generated-badge', pattern: /\u{1F916}\s*generated/iu },
]

/**
 * Returns every attribution match found in `text`.
 * @param {string} text
 * @returns {{ id: string, line: number, excerpt: string }[]}
 */
export function findAttribution(text) {
  const findings = []
  text.split(/\r?\n/).forEach((lineText, index) => {
    for (const { id, pattern } of ATTRIBUTION_PATTERNS) {
      if (pattern.test(lineText)) {
        findings.push({ id, line: index + 1, excerpt: lineText.trim().slice(0, 120) })
      }
    }
  })
  return findings
}
