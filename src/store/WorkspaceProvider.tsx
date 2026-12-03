import type { ReactNode } from 'react'
import { WorkspaceContext } from './WorkspaceContext'
import type { WorkspaceStore } from './workspaceStore'

export function WorkspaceProvider({
  store,
  children,
}: {
  store: WorkspaceStore
  children: ReactNode
}) {
  return <WorkspaceContext.Provider value={store}>{children}</WorkspaceContext.Provider>
}
