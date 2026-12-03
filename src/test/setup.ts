import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import { resetBackupLog } from '../shared/storage'

afterEach(() => {
  cleanup()
  resetBackupLog()
  if (typeof localStorage !== 'undefined') localStorage.clear()
})
