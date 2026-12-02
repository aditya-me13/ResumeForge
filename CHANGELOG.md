# Changelog

All notable changes to this project are documented here.
Versions follow `vA.B.C`: A = major or breaking, B = feature, C = bug fix (see CONTRIBUTING.md).

## [v0.1.0] - 2026-12-03

### Added

- Vite + React + TypeScript (strict) app shell with a version footer.
- GitHub Pages deployment workflow (served from `/ResumeForge/`).
- CI: lint (oxlint), format (Prettier), typecheck, tests with coverage (Vitest), build, npm audit.
- Repository policy: Conventional Commits, at least 2 commits per PR, no AI attribution, gitleaks secret scan.
- Git hooks via husky: lint-staged and gitleaks on pre-commit, commitlint on commit-msg.
- README, CONTRIBUTING, pull request and issue templates, first architecture decision record.
