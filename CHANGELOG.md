# Changelog

All notable changes to this project are documented here.
Versions follow `vA.B.C`: A = major or breaking, B = feature, C = bug fix (see CONTRIBUTING.md).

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
