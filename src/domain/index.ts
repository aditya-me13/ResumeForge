export * from './types'
export { SAMPLE_MASTER } from './sampleMaster'
export { resolveVariant, type ResolveDiagnostics, type ResolveResult } from './resolveVariant'
export {
  createVariantFromMaster,
  forkVariant,
  pickPhrasingId,
  syncVariant,
  type CreateVariantOptions,
  type SyncOptions,
} from './variant'
export { WorkspaceSchema } from './schema'
export {
  CURRENT_SCHEMA_VERSION,
  EMPTY_MASTER,
  MIGRATIONS,
  createEmptyWorkspace,
  createSampleWorkspace,
  addVariantToWorkspace,
  createWorkspaceFromMaster,
  removeVariantFromWorkspace,
  isSampleWorkspace,
  normalizeWorkspace,
  parseWorkspace,
  type Migration,
  type ParseOptions,
  type WorkspaceError,
  type WorkspaceErrorCode,
} from './workspace'
export {
  moveInArray,
  moveSection,
  moveVariantBullet,
  moveVariantItem,
  renameVariant,
  setBulletIncluded,
  setBulletOverride,
  setBulletPhrasing,
  setItemIncluded,
  setSectionIncluded,
  setVariantTone,
} from './variantEdits'
export { collectShelf, type ShelfEntry } from './shelf'
export {
  SECTION_TITLES,
  addBullet,
  addItem,
  addLink,
  addPhrasing,
  addSection,
  moveBullet,
  moveItem,
  moveMasterSection,
  removeBullet,
  removeItem,
  removeLink,
  removePhrasing,
  removeSection,
  updateItem,
  updateLink,
  updatePhrasing,
  updateProfile,
  updateSection,
  type ItemPatch,
  type ProfilePatch,
} from './masterEdits'
export {
  ACCENTS,
  COLUMNS,
  DEFAULT_STYLE,
  DENSITIES,
  FONT_SCALE,
  LAYOUTS,
  PAPER_MM,
  PAPER_SIZES,
  SIDEBAR_WIDTHS,
  THEMES,
  THEME_IDS,
  clampFontScale,
  normalizeStyle,
  pageTokens,
  type Column,
  type Density,
  type FontFamily,
  type Layout,
  type PageTokens,
  type PaperSize,
  type SidebarWidth,
  type ThemeId,
  type VariantStyle,
} from './style'
export { defaultColumn, sectionColumn, setSectionColumn, setVariantStyle } from './layout'
export { PRESETS, applyPreset, type SectorPreset } from './presets'
export { TIGHT_THRESHOLD, assessFit, tightenStyle, type FitReport, type FitState } from './fit'
