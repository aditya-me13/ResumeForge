import type { MasterResume } from '../../domain'

/** Applies a master edit; edits sharing a coalesce key in quick succession form one undo step. */
export type MasterChange = (
  update: (master: MasterResume) => MasterResume,
  coalesceKey?: string,
) => void
