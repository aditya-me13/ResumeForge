import { useContext } from 'react'
import { useStore } from 'zustand'
import { WorkspaceContext } from './WorkspaceContext'
import type { WorkspaceState, WorkspaceStore } from './workspaceStore'

function useWorkspaceStore(): WorkspaceStore {
  const store = useContext(WorkspaceContext)
  if (!store) throw new Error('useWorkspace must be used inside <WorkspaceProvider>')
  return store
}

/** Reads from the workspace store; re-renders only when the selected value changes. */
export function useWorkspace<T>(selector: (state: WorkspaceState) => T): T {
  return useStore(useWorkspaceStore(), selector)
}
