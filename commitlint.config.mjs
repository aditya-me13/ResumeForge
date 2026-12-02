import { findAttribution } from './scripts/attribution.mjs'

/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'no-ai-attribution': ({ raw }) => {
          const findings = findAttribution(raw ?? '')
          return [
            findings.length === 0,
            `AI attribution is not allowed: ${findings.map((f) => f.excerpt).join('; ')}`,
          ]
        },
      },
    },
  ],
  rules: {
    'no-ai-attribution': [2, 'always'],
    'body-max-line-length': [1, 'always', 100],
  },
}
