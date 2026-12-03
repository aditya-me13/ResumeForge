import { createContext } from 'react'
import type { WorkspaceStore } from './workspaceStore'

export const WorkspaceContext = createContext<WorkspaceStore | null>(null)
