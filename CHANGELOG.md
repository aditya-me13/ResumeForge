# Changelog

All notable changes to this project are documented here.
Versions follow `vA.B.C`: A = major or breaking, B = feature, C = bug fix (see CONTRIBUTING.md).

## [v1.0.0] - 2026-12-04

First stable release (MVP): import, master and versions, on-page arranging, design and presets, page fit, one-click PDF, and local data safety, as described in the README.

### Added

- README user guide, feature overview and privacy notes.
- Stability policy (CONTRIBUTING): data saved by any v1 release keeps loading in later releases; breaking changes to stored data require a migration and a major version.

## [v0.9.0] - 2026-12-04

### Added

- Backup reminder in the footer: shows when you last exported a backup, and nudges with an "Export backup now" button when there has never been one or the last is 14 or more days old. Hidden while the sample is shown.
- Crash recovery: if a screen fails to render, a notice replaces it (instead of a blank page) with Download backup, Undo last change and Try again. Your data stays saved.

## [v0.8.1] - 2026-12-04

### Fixed

- The fit meter no longer reads fuller in Arrange mode than in Edit content mode: per-bullet tools now float above the bullet instead of taking line width, so the editable page wraps lines like the preview and the PDF.

## [v0.8.0] - 2026-12-04

### Added

- One-click **Download PDF** for the active version, saved as `Name_Version.pdf`.
- The PDF has real, selectable text (ATS-readable), matches the page's theme, accent, spacing, text size, paper size and one- or two-column layout, keeps section titles with their first entry, and never hyphenates words.
- ADR 0004 records the PDF export approach.

## [v0.7.0] - 2026-12-04

### Added

- Design panel for each version: four curated themes (Classic, Modern, Minimal, Executive), six accent colours, spacing (compact, normal, airy), text size (85–115 %) and paper size (A4 or US Letter).
- Two-column layout with a sidebar (narrow, medium or wide). Skills, education, certifications and awards start in the sidebar; move any section with "To sidebar" / "To main" and drag to reorder within a column.
- Sector presets (Balanced, Finance, Tech, Consulting, Academic) set the tone, look and usual section order in one click, keeping hidden content and version-only edits. New versions start from the preset for their tone.
- Page fit meter: shows how full the page is, marks where page 2 starts, and "Fit to one page" tightens spacing, then text size, until it fits (one undo step).

### Changed

- The canvas and the preview share one page renderer driven by the same theme tokens the PDF export will use.
- Saved versions without a style load with the default look; no migration is needed.

## [v0.6.0] - 2026-12-04

### Added

- Interactive page for each version: drag sections, entries and bullets to reorder them, with the mouse, touch or keyboard (focus a handle, Space, arrow keys, Space).
- Hover tools on the page: hide anything from this version, pick which wording a bullet uses, or edit a bullet's text for this version only (marked "edited here", with Reset).
- Shelf: lists everything a version hides and brings it back with one click.
- Version settings: rename, change tone (bullets switch to wordings for that tone), duplicate, delete, and create new versions from the whole master or a copy of the current version.

### Changed

- The section checklist is replaced by hiding and dragging directly on the page.

## [v0.5.0] - 2026-12-04

### Added

- Edit content mode: edit the master resume directly with the live preview alongside.
- Profile and links; sections (rename, change type, reorder, remove, add); entries with fields that match the section (role/company, degree/school, category…); bullets (add, reorder, remove).
- Alternative wordings per tone for any bullet (neutral, finance, tech, consulting, academic). Versions in that tone pick up the matching wording automatically.
- Master edits flow into every version: new content is added to the current version and kept aside in the others; deleted content disappears everywhere.
- Typing in a field is undone in one step instead of letter by letter.

## [v0.4.0] - 2026-12-04

### Added

- Import your existing resume from PDF, DOCX, PPTX or pasted text. Files are read in your browser and never uploaded.
- PDF import keeps reading order, keeps right-aligned dates with their role, and reads two-column layouts column by column. Scanned PDFs are detected.
- Recognises name, contact details, section headings, roles/degrees with dates, company and location, bullets (including wrapped lines) and skill categories.
- Review screen: every line shows what it was recognised as, uncertain lines are highlighted, any line can be corrected, and a live preview updates as you fix things.
- Imported resumes become your master with a "General" version; importing can be undone.
- Banner and "Import resume" button to replace the built-in sample.

### Changed

- Architecture decisions recorded: TypeScript in the browser with an optional Python backend later (ADR 0002), client-side import with review (ADR 0003).

## [v0.3.0] - 2026-12-04

### Added

- Your work is saved automatically in this browser (IndexedDB) and survives reloads; the app asks the browser to keep the data persistent.
- Undo and redo for edits (buttons and Cmd/Ctrl+Z, Shift+Cmd/Ctrl+Z, Ctrl+Y).
- Export the whole workspace as a backup file and restore it later (validated, upgraded if older, undoable).
- Recovery screen if saved data cannot be read: nothing is overwritten until you download it or start fresh.
- Sections panel to show, hide and reorder sections of the active version.
- Save status in the footer.

### Changed

- Every merge to main now tags the version and publishes a GitHub release automatically.
- Pull requests must bump the version by exactly one level and add a changelog entry.

## [v0.2.0] - 2026-12-03

### Added

- Domain model: a master resume as the content library, with bullets that can hold several tone-tagged phrasings, and variants as ordered views over it (inclusion, order, phrasing choice, variant-only overrides).
- `resolveVariant`: the single pure function that turns master + variant into what gets rendered, with diagnostics for missing and newly added (unplaced) content.
- Variant operations: create from master with tone-matched phrasings, fork, and sync after master edits.
- Workspace validation (zod) and a schema migration framework (schema v1).
- Read-only resume preview with a switcher between sample Balanced, Finance and Tech versions.

## [v0.1.0] - 2026-12-03

### Added

- Vite + React + TypeScript (strict) app shell with a version footer.
- GitHub Pages deployment workflow (served from `/ResumeForge/`).
- CI: lint (oxlint), format (Prettier), typecheck, tests with coverage (Vitest), build, npm audit.
- Repository policy: Conventional Commits, at least 2 commits per PR, no AI attribution, gitleaks secret scan.
- Git hooks via husky: lint-staged and gitleaks on pre-commit, commitlint on commit-msg.
- README, CONTRIBUTING, pull request and issue templates, first architecture decision record.
