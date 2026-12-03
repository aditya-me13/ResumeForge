# ResumeForge

Tailor one **master resume** into many **sector-specific versions** (finance, tech, balanced…) with a
drag-and-drop, grid-based editor, then download a professional, ATS-readable PDF in one click.

> Status: `v1` MVP. See [CHANGELOG.md](CHANGELOG.md).

## Features

- **Import** an existing resume (PDF, DOCX, PPTX or pasted text). It is parsed entirely in your browser, and a review screen lets you correct anything the parser got wrong.
- **One master, many versions.** Edit content once in the master, including alternative wordings per tone (finance, tech, consulting, academic). Every version picks it up.
- **Arrange each version on the page.** Drag sections, entries and bullets (mouse, touch or keyboard), hide anything, pick a wording, or edit text for one version only. Hidden content waits on the shelf.
- **Design.** Choose from four professional themes, six accent colours, three spacing levels and text sizes from 85 to 115%. Use one or two columns, on A4 or US Letter. Sector presets set tone, look and section order in one click.
- **Page fit.** A meter shows how full the page is, and "Fit to one page" tightens spacing and text size for you.
- **One-click PDF** with real, selectable text that applicant tracking systems can read.
- **Your data stays with you.** It autosaves in this browser (IndexedDB) with undo and redo, offers backup export and restore with reminders, and recovers from crashes.

## Using ResumeForge

1. **Import** your resume, or explore the sample first.
2. **Edit content** to fix and complete the master. Add tone-specific wordings for the bullets that matter.
3. **New version** for each target (e.g. "Finance – Goldman"). It starts from the sector preset for its tone.
4. **Arrange version**: drag, hide and reword on the page until it fits on one page.
5. **Download PDF.**
6. **Export backup** now and then. Your data lives only in this browser, and clearing site data removes it.

## Privacy

There is no server. Your resume files are parsed and your PDFs are built on your device, and nothing is uploaded. Data is stored in your browser's IndexedDB; the backup file is the only copy outside it.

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
              import (extractors + structurer + review UI), master-editor, canvas (drag and drop + shelf),
              versions, design (themes, presets, page fit), page (shared page renderer), preview, pdf, backup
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
