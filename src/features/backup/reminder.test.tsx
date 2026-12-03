import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSampleWorkspace } from '../../domain'
import { FIXED_NOW } from '../../domain/testing/fixtures'
import { BACKUP_LOG_KEY, createBackupLog, getBackupLog } from '../../shared/storage'
import { BackupReminderNotice } from './BackupReminderNotice'
import { backupReminder } from './reminder'

const daysBefore = (days: number) =>
  new Date(FIXED_NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString()

describe('backupReminder', () => {
  it('says nothing while the sample is shown', () => {
    expect(backupReminder(undefined, FIXED_NOW, false).level).toBe('none')
  })

  it('warns when there has never been a backup', () => {
    expect(backupReminder(undefined, FIXED_NOW, true)).toEqual({
      level: 'warn',
      text: 'No backup yet. Your resume exists only in this browser.',
    })
  })

  it.each([
    [0, 'info', 'Last backup today.'],
    [1, 'info', 'Last backup yesterday.'],
    [13, 'info', 'Last backup 13 days ago.'],
    [14, 'warn', 'Last backup 14 days ago. Export a fresh copy.'],
  ])('%i days → %s', (days, level, text) => {
    expect(backupReminder(daysBefore(days), FIXED_NOW, true)).toEqual({ level, text })
  })

  it('treats an unreadable date as no backup', () => {
    expect(backupReminder('yesterday-ish', FIXED_NOW, true).level).toBe('warn')
  })
})

describe('backup log', () => {
  it('persists and notifies', () => {
    const storage = new Map<string, string>()
    const log = createBackupLog({
      getItem: (k) => storage.get(k) ?? null,
      setItem: (k, v) => void storage.set(k, v),
    })
    const listener = vi.fn<() => void>()
    log.subscribe(listener)
    log.record('2026-01-01T00:00:00.000Z')
    expect(storage.get(BACKUP_LOG_KEY)).toBe('2026-01-01T00:00:00.000Z')
    expect(log.get()).toBe('2026-01-01T00:00:00.000Z')
    expect(listener).toHaveBeenCalledOnce()
  })

  it('keeps working when storage throws', () => {
    const log = createBackupLog({
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('quota')
      },
    })
    expect(log.get()).toBeUndefined()
    log.record('2026-01-01T00:00:00.000Z')
    expect(log.get()).toBe('2026-01-01T00:00:00.000Z')
  })
})

describe('BackupReminderNotice', () => {
  beforeEach(() => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:backup')
    vi.spyOn(URL, 'revokeObjectURL').mockReturnValue(undefined)
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockReturnValue(undefined)
  })
  afterEach(() => vi.restoreAllMocks())

  it('nudges, exports a backup and then shows when it was made', () => {
    render(
      <BackupReminderNotice
        workspace={createSampleWorkspace(FIXED_NOW)}
        hasOwnData
        now={FIXED_NOW}
      />,
    )
    expect(screen.getByText(/No backup yet/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Export backup now' }))

    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledOnce()
    expect(getBackupLog().get()).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Export backup now' })).not.toBeInTheDocument()
  })

  it('stays hidden for the sample', () => {
    const { container } = render(
      <BackupReminderNotice workspace={createSampleWorkspace(FIXED_NOW)} hasOwnData={false} />,
    )
    expect(container).toBeEmptyDOMElement()
  })
})
