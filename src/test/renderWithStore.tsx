import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { FIXED_NOW } from '../domain/testing/fixtures'
import { createMemoryAdapter, type StorageAdapter } from '../shared/storage'
import { createWorkspaceStore, WorkspaceProvider, type WorkspaceStore } from '../store'

/** Renders UI with a real workspace store backed by memory (hydrated unless `hydrate: false`). */
export async function renderWithStore(
  ui: ReactElement,
  {
    adapter = createMemoryAdapter(),
    hydrate = true,
  }: { adapter?: StorageAdapter; hydrate?: boolean } = {},
): Promise<ReturnType<typeof render> & { store: WorkspaceStore }> {
  const store = createWorkspaceStore({ adapter, now: () => FIXED_NOW })
  if (hydrate) await store.getState().hydrate()
  const utils = render(<WorkspaceProvider store={store}>{ui}</WorkspaceProvider>)
  return { ...utils, store }
}
