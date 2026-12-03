# ADR 0002: TypeScript in the browser, Python only for a future backend

- Status: accepted
- Date: 2026-12-04

## Context

The question was whether the project should lean on Python. ResumeForge is hosted on GitHub Pages
(static files only), its editor is an interactive drag-and-drop UI, and resumes are personal data.

## Decision

- The whole app is TypeScript running in the browser: UI, domain model, import parsing and PDF export.
- No Python in the browser (e.g. Pyodide): a 10 MB+ runtime and slow start-up for no feature gain.
- If a backend is added later (AI rewriting, server-side parsing fallback for difficult files,
  job-description matching at scale), it may be a separate Python service behind an API. The app
  already isolates such boundaries (`StorageAdapter`, `Extractor`), so this does not require a rewrite.

## Consequences

- Free static hosting and no server costs.
- Files are parsed on the user's device and never uploaded, which is a privacy advantage.
- One language end to end: shared types between editor, parser and exporter, and one test toolchain.
- Parsing quality relies on JavaScript libraries (pdf.js) and our own heuristics, with a review
  screen for corrections. Heavier NLP waits for the optional backend.
