import { describe, expect, it } from 'vitest'
import { pdfFileName } from './fileName'

describe('pdfFileName', () => {
  it.each([
    ['Alex Morgan', 'Finance', 'Alex_Morgan_Finance.pdf'],
    ['  José  Núñez ', 'Tech: Backend / Infra', 'Jose_Nunez_Tech_Backend_Infra.pdf'],
    ['', 'General', 'General.pdf'],
    ['', '', 'Resume.pdf'],
    ['../etc', 'passwd', 'etc_passwd.pdf'],
    ['李雷', '金融', '李雷_金融.pdf'],
  ])('%j + %j → %s', (name, version, expected) => {
    expect(pdfFileName(name, version)).toBe(expected)
  })

  it('keeps names to a sensible length', () => {
    expect(pdfFileName('A'.repeat(200), 'B').length).toBeLessThanOrEqual(84)
  })
})
