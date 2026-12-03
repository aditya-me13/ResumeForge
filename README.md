# ResumeForge

Tailor one **master resume** into many **sector-specific versions** (finance, tech, balanced…) with a
drag-and-drop, grid-based editor, then download a professional, ATS-readable PDF in one click.

> Status: early development (`v0.x`). See [CHANGELOG.md](CHANGELOG.md).

**Available now:** import your resume (PDF, DOCX, PPTX or pasted text) with a review screen, edit the master resume (including alternative wordings per tone), create and manage tailored versions, drag, hide, reword and edit content per version on the page, themes, two-column layout and sector presets, a one-page fit meter with fit-to-page, one-click text-based PDF download, autosave in your browser, undo/redo, and backup/restore.

## Planned features (MVP)

- Import an existing resume (PDF, DOCX, PPTX) into a structured master, parsed entirely in the browser.
- Master + variants: edit once in the master, and every variant updates unless you override it.
- Page canvas: drag, reorder and toggle sections, items and bullets, in one or two columns.
- Curated professional themes and sector presets, plus a one-page fit meter.
- One-click PDF export with real, selectable text.
- Local-first: data stays in your browser (IndexedDB), with workspace backup and restore.

## Getting started

Requirements: Node.js 24 (see `.nvmrc`).

```bash
npm install     # also installs git hooks
npm run dev     # http://localhost:5173
```

## Scripts

| Script                      | Purpose                                                |
| --------------------------- | ------------------------------------------------------ |
| `npm run dev`               | Start the dev server                                   |
| `npm run build`             | Type-check and build to `dist/`                        |
| `npm run preview`           | Serve the production build locally                     |
| `npm run lint`              | Lint with oxlint (warnings fail)                       |
| `npm run format`            | Format with Prettier                                   |
| `npm run typecheck`         | TypeScript project check                               |
| `npm test`                  | Run unit and component tests (Vitest)                  |
| `npm run test:coverage`     | Tests with coverage report                             |
| `npm run check:attribution` | Policy check for disallowed attribution text           |
| `npm run check`             | Everything CI runs on code (lint, format, types, test) |

## Project structure

```
src/
  app/        App shell and composition root
  domain/     Framework-free core: types, resolveVariant, variant operations, schema and migrations
  store/      Workspace store (zustand): undo/redo, hydration, autosave
  features/   Feature modules, each with an index.ts public API:
              import (extractors + structurer + review UI), master-editor, canvas (drag and drop + shelf), versions, preview, backup
  shared/     Framework-free utilities, config and storage adapters (IndexedDB)
  styles/     Global styles and design tokens
scripts/      Repository tooling (policy checks)
docs/adr/     Architecture decision records
```

## Releases

Each merged PR bumps the version (`vA.B.C`: A major, B feature, C fix). The Release workflow then tags
it and publishes a GitHub release from the matching `CHANGELOG.md` section.

## Deployment

Every push to `main` is built and deployed to GitHub Pages by `.github/workflows/deploy.yml`.
The app is served from `/ResumeForge/`; override it with `VITE_BASE_PATH` (see `.env.example`).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the branching, commit, versioning and pull request rules.
