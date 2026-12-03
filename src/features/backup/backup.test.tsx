import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createEmptyWorkspace, createSampleWorkspace, type Workspace } from '../../domain'
import { FIXED_NOW } from '../../domain/testing/fixtures'
import { BackupControls } from './BackupControls'
import { backupFileName, readBackup, serializeBackup } from './backupFile'

describe('backup file', () => {
  it('round-trips a workspace', () => {
    const workspace = createSampleWorkspace(FIXED_NOW)
    expect(readBackup(serializeBackup(workspace, FIXED_NOW))).toEqual({
      ok: true,
      value: workspace,
    })
  })

  it('marks the file with the app and export time', () => {
    const data = JSON.parse(serializeBackup(createEmptyWorkspace(), FIXED_NOW)) as object
    expect(data).toMatchObject({ app: 'ResumeForge', exportedAt: FIXED_NOW.toISOString() })
  })

  it('names files by date', () => {
    expect(backupFileName(FIXED_NOW)).toBe('resumeforge-backup-2026-01-01.json')
  })

  it('rejects non-JSON text', () => {
    expect(readBackup('not json')).toMatchObject({ ok: false, error: { code: 'invalid' } })
  })
})

describe('BackupControls', () => {
  const chooseFile = (content: string, name = 'backup.json') => {
    const input = screen.getByLabelText('Backup file')
    fireEvent.change(input, {
      target: { files: [new File([content], name, { type: 'application/json' })] },
    })
  }

  it('restores a valid backup', async () => {
    const onRestore = vi.fn<(workspace: Workspace) => void>()
    render(<BackupControls workspace={createEmptyWorkspace()} onRestore={onRestore} />)

    chooseFile(serializeBackup(createSampleWorkspace(FIXED_NOW), FIXED_NOW))

    await waitFor(() => expect(onRestore).toHaveBeenCalledWith(createSampleWorkspace(FIXED_NOW)))
    expect(screen.getByRole('status')).toHaveTextContent('Restored “backup.json”')
  })

  it('reports an invalid backup without restoring', async () => {
    const onRestore = vi.fn<(workspace: Workspace) => void>()
    render(<BackupControls workspace={createEmptyWorkspace()} onRestore={onRestore} />)

    chooseFile('{"hello": "world"}')

    expect(await screen.findByRole('alert')).toHaveTextContent('no valid schema version')
    expect(onRestore).not.toHaveBeenCalled()
  })
})
