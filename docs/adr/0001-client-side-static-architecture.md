# ADR 0001: Client-side, static architecture

- Status: accepted
- Date: 2026-12-03

## Context

ResumeForge starts as a free tool hosted on GitHub Pages, with a possible move to production later.
Resumes contain personal data, and users bring existing files (PDF, DOCX, PPTX).

## Decision

- Build a static single-page app with React, Vite and TypeScript (strict). No backend in v1.
- Parse imported files in the browser (pdfjs-dist, mammoth, jszip). Files never leave the device.
- Persist data locally in IndexedDB behind a `StorageAdapter` interface, with workspace export and import
  for backups. A schema version and migrations are in place from day one.
- Generate PDFs with `@react-pdf/renderer` from the same resolved data the canvas renders, so the PDF
  contains real, ATS-readable text.
- Lint with oxlint instead of ESLint: it is fast, ships with the Vite template and supports the
  TypeScript 7 toolchain.

## Consequences

- Hosting is free and simple, and privacy is strong by default.
- No cross-device sync until a backend exists. `StorageAdapter` keeps that change contained.
- AI features need either a user-provided key (kept only in the browser) or a backend later.
